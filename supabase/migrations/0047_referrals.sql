-- =====================================================================
-- Prancheta — programa de convite
--
-- Cada técnico tem um link (?convite=<código>): o código são os 10
-- primeiros caracteres do id do clube, sem traços. Quem cria o clube vindo
-- de um convite fica ligado a quem convidou (clubs.referred_by), os dois
-- viram amigos na hora, e quando o convidado completa 3 jogos valendo
-- pontos (match_points) os DOIS ganham 2 Pacotes de Recompensa — uma vez.
--
-- Contra abuso: só vale para clube criado há menos de 2 dias, ninguém
-- convida a si mesmo, e cada técnico ganha prêmio por no máximo 10
-- convidados a cada 30 dias. Leve: 2 colunas no clube, nenhuma tabela nova.
-- =====================================================================

alter table public.clubs add column if not exists referred_by uuid references public.clubs (id) on delete set null;
alter table public.clubs add column if not exists referral_paid_at timestamptz;
create index if not exists clubs_referred_by on public.clubs (referred_by) where referred_by is not null;

-- prêmio de convite (espelho de REFERRAL em lib/referral.ts)
create or replace function public.referral_packs() returns int language sql immutable as $$ select 2 $$;
create or replace function public.referral_games() returns int language sql immutable as $$ select 3 $$;

create or replace function public.club_by_invite(p_code text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.clubs
   where length(p_code) = 10 and p_code ~ '^[0-9a-f]+$' and replace(id::text, '-', '') like p_code || '%'
   limit 1
$$;
revoke all on function public.club_by_invite(text) from public, anon, authenticated;

-- quem convidou (para a tela de entrada mostrar "convite do clube X"); aberto a visitantes
create or replace function public.invite_info(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', c.name, 'tag', c.tag, 'crest', c.crest)
    from public.clubs c where c.id = public.club_by_invite(lower(p_code)) and c.squad is not null
$$;
revoke all on function public.invite_info(text) from public;
grant execute on function public.invite_info(text) to anon, authenticated;

-- liga o clube recém-criado a quem convidou (uma vez) e já faz os dois amigos
create or replace function public.accept_invite(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  me public.clubs;
  inviter uuid := public.club_by_invite(lower(p_code));
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  select * into me from public.clubs where id = uid for update;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  if inviter is null or inviter = uid then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  if me.referred_by is not null then return jsonb_build_object('ok', false, 'reason', 'already'); end if;
  if me.created_at < now() - interval '2 days' then return jsonb_build_object('ok', false, 'reason', 'old'); end if;
  update public.clubs set referred_by = inviter where id = uid;
  insert into public.friendships (requester, addressee, created_at, accepted_at)
  select inviter, uid, now(), now()
   where not exists (select 1 from public.friendships f where (f.requester = inviter and f.addressee = uid) or (f.requester = uid and f.addressee = inviter));
  update public.friendships set accepted_at = coalesce(accepted_at, now())
   where (requester = inviter and addressee = uid) or (requester = uid and addressee = inviter);
  return jsonb_build_object('ok', true, 'name', (select name from public.clubs where id = inviter));
end $$;
revoke all on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;

-- 3º jogo do convidado: paga os dois (uma vez; teto de 10 prêmios por quem convida a cada 30 dias)
create or replace function public.referral_on_match() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c record;
begin
  select id, referred_by, referral_paid_at into c from public.clubs where id = new.club_id;
  if c.referred_by is null or c.referral_paid_at is not null then return null; end if;
  if (select count(*) from public.match_points where club_id = new.club_id) < public.referral_games() then return null; end if;
  update public.clubs set referral_paid_at = now() where id = c.id and referral_paid_at is null;
  if not found then return null; end if;
  perform public.give_packs(c.id, public.referral_packs());
  if (select count(*) from public.clubs where referred_by = c.referred_by and referral_paid_at > now() - interval '30 days') <= 10 then
    perform public.give_packs(c.referred_by, public.referral_packs());
  end if;
  return null;
end $$;
drop trigger if exists referral_on_match on public.match_points;
create trigger referral_on_match after insert on public.match_points for each row execute function public.referral_on_match();

-- meus convidados (tela de amigos): progresso de cada um
create or replace function public.my_referrals() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'invited', coalesce((
      select jsonb_agg(jsonb_build_object('name', c.name, 'tag', c.tag, 'crest', c.crest,
               'games', least(public.referral_games(), (select count(*) from public.match_points m where m.club_id = c.id)),
               'paid', c.referral_paid_at is not null) order by c.created_at desc)
        from public.clubs c where c.referred_by = auth.uid()), '[]'::jsonb),
    'by', (select jsonb_build_object('name', i.name, 'tag', i.tag, 'crest', i.crest,
                   'games', least(public.referral_games(), (select count(*) from public.match_points m where m.club_id = me.id)),
                   'paid', me.referral_paid_at is not null)
             from public.clubs me join public.clubs i on i.id = me.referred_by where me.id = auth.uid()))
$$;
revoke all on function public.my_referrals() from public, anon;
grant execute on function public.my_referrals() to authenticated;
