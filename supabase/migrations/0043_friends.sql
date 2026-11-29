-- =====================================================================
-- Prancheta — amigos
--
-- Convite → aceite. Uma linha por par (quem convidou, quem recebeu);
-- accepted_at preenchido = amigos. Recusar ou desfazer apaga a linha.
-- Limites: 200 amigos e 30 convites pendentes enviados por técnico.
-- O aviso de convite novo vem no ping que o app já manda a cada minuto
-- (nenhuma consulta extra). Ranking só com amigos: friends_ranking().
-- =====================================================================

create table if not exists public.friendships (
  requester   uuid not null references public.clubs (id) on delete cascade,
  addressee   uuid not null references public.clubs (id) on delete cascade,
  created_at  timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (requester, addressee),
  check (requester <> addressee)
);
create index if not exists friendships_addressee on public.friendships (addressee, accepted_at);
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

-- relação entre o técnico logado e outro clube: none | friend | sent | received
create or replace function public.friend_relation(p_me uuid, p_other uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when f.accepted_at is not null then 'friend' when f.requester = p_me then 'sent' else 'received' end
      from public.friendships f
     where (f.requester = p_me and f.addressee = p_other) or (f.requester = p_other and f.addressee = p_me)
     limit 1), 'none')
$$;
revoke all on function public.friend_relation(uuid, uuid) from public, anon, authenticated;

/* ------------------------------------------------------------ buscar */

-- sem busca: técnicos cadastrados mais recentes; com busca: nome ou sigla do clube
create or replace function public.friend_candidates(p_q text default null, p_limit int default 20) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  q text := nullif(trim(lower(p_q)), '');
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'crest', c.crest, 'division', c.division,
                                        'relation', public.friend_relation(uid, c.id)) order by c.ord)
      from (
        select cl.*, row_number() over (order by
                 case when q is not null and lower(cl.name) like q || '%' then 0 else 1 end,
                 cl.created_at desc) as ord
          from public.clubs cl
         where cl.id <> uid and cl.squad is not null
           and (q is null or lower(cl.name) like '%' || q || '%' or lower(cl.tag) = q)
         order by ord
         limit least(greatest(p_limit, 1), 40)
      ) c), '[]'::jsonb);
end $$;
revoke all on function public.friend_candidates(text, int) from public, anon;
grant execute on function public.friend_candidates(text, int) to authenticated;

/* ------------------------------------------------------------ ações */

create or replace function public.friend_request(p_to uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  rel text;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_to = uid then raise exception 'não dá para convidar você mesmo' using errcode = '22023'; end if;
  if not exists (select 1 from public.clubs where id = p_to and squad is not null) then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  rel := public.friend_relation(uid, p_to);
  if rel = 'friend' or rel = 'sent' then return rel; end if;
  if rel = 'received' then
    -- ele já tinha convidado: vira amizade na hora
    update public.friendships set accepted_at = now() where requester = p_to and addressee = uid;
    return 'friend';
  end if;
  if (select count(*) from public.friendships where requester = uid and accepted_at is null) >= 30 then
    raise exception 'muitos convites pendentes' using errcode = 'P0031';
  end if;
  if (select count(*) from public.friendships where (requester = uid or addressee = uid) and accepted_at is not null) >= 200 then
    raise exception 'limite de amigos' using errcode = 'P0032';
  end if;
  insert into public.friendships (requester, addressee) values (uid, p_to) on conflict do nothing;
  return 'sent';
end $$;
revoke all on function public.friend_request(uuid) from public, anon;
grant execute on function public.friend_request(uuid) to authenticated;

create or replace function public.friend_respond(p_from uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_accept then
    if (select count(*) from public.friendships where (requester = uid or addressee = uid) and accepted_at is not null) >= 200 then
      raise exception 'limite de amigos' using errcode = 'P0032';
    end if;
    update public.friendships set accepted_at = now() where requester = p_from and addressee = uid and accepted_at is null;
    return case when found then 'friend' else 'none' end;
  end if;
  delete from public.friendships where requester = p_from and addressee = uid and accepted_at is null;
  return 'none';
end $$;
revoke all on function public.friend_respond(uuid, boolean) from public, anon;
grant execute on function public.friend_respond(uuid, boolean) to authenticated;

-- desfaz amizade ou cancela convite enviado
create or replace function public.friend_remove(p_other uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.friendships
   where (requester = auth.uid() and addressee = p_other) or (requester = p_other and addressee = auth.uid() and accepted_at is not null)
$$;
revoke all on function public.friend_remove(uuid) from public, anon;
grant execute on function public.friend_remove(uuid) to authenticated;

/* ------------------------------------------------------------ listas */

create or replace function public.my_friends() returns jsonb
language sql stable security definer set search_path = public as $$
  with mine as (
    select case when f.requester = auth.uid() then f.addressee else f.requester end as other,
           case when f.accepted_at is not null then 'friend' when f.requester = auth.uid() then 'sent' else 'received' end as rel,
           coalesce(f.accepted_at, f.created_at) as at
      from public.friendships f
     where f.requester = auth.uid() or f.addressee = auth.uid()
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'crest', c.crest, 'division', c.division,
                                              'relation', m.rel, 'at', m.at, 'last_seen', p.last_seen) order by m.at desc), '[]'::jsonb)
    from mine m join public.clubs c on c.id = m.other
    left join public.presence p on p.user_id = c.id
$$;
revoke all on function public.my_friends() from public, anon;
grant execute on function public.my_friends() to authenticated;

-- ranking só com amigos (e você)
create or replace function public.friends_ranking(p_week boolean default false)
returns table (pos bigint, club_id uuid, name text, tag text, crest text, division smallint,
               score integer, wins integer, titles integer, cup_titles integer, seasons integer, me boolean)
language sql stable security definer set search_path = public as $$
  with circle as (
    select auth.uid() as id
    union
    select case when f.requester = auth.uid() then f.addressee else f.requester end
      from public.friendships f
     where (f.requester = auth.uid() or f.addressee = auth.uid()) and f.accepted_at is not null
  ), ranked as (
    select rank() over (order by s.score desc, s.division desc, s.titles + s.cup_titles desc, s.wins desc) as pos, s.*
      from public.club_scores(p_week) s
     where s.club_id in (select id from circle)
  )
  select r.pos, r.club_id, r.name, r.tag, r.crest, r.division, r.score, r.wins, r.titles, r.cup_titles, r.seasons, r.club_id = auth.uid()
    from ranked r order by r.pos, r.name
$$;
revoke all on function public.friends_ranking(boolean) from public, anon;
grant execute on function public.friends_ranking(boolean) to authenticated;

/* ------------------------------------- aviso de convite (no ping) */

-- o ping de presença (1 por minuto com a aba visível) passa a devolver os
-- convites pendentes: nenhum pedido a mais para avisar o técnico
drop function if exists public.ping(text);
create or replace function public.ping(p_screen text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return null; end if;
  insert into public.presence (user_id, last_seen, screen) values (uid, now(), left(p_screen, 40))
  on conflict (user_id) do update set last_seen = excluded.last_seen, screen = excluded.screen;
  insert into public.activity_days (user_id, day) values (uid, (now() at time zone 'America/Sao_Paulo')::date)
  on conflict do nothing;
  return (
    select jsonb_build_object('invites', count(*),
                              'last', (select jsonb_build_object('name', c.name, 'tag', c.tag, 'at', f2.created_at)
                                         from public.friendships f2 join public.clubs c on c.id = f2.requester
                                        where f2.addressee = uid and f2.accepted_at is null
                                        order by f2.created_at desc limit 1))
      from public.friendships f where f.addressee = uid and f.accepted_at is null);
end $$;
revoke all on function public.ping(text) from public, anon;
grant execute on function public.ping(text) to authenticated;
