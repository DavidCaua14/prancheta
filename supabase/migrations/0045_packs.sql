-- =====================================================================
-- Prancheta — Pacotes de Recompensa e cartas exclusivas (Ídolo e Fenômeno)
--
-- Pacote só se ganha jogando (nunca com dinheiro): fim de temporada, final
-- ou título de copa, 7º dia seguido do baú, todas as missões do evento da
-- semana e cada conquista resgatada. Cada pacote dá UM prêmio: moedas
-- (quase sempre) ou uma carta exclusiva (raro). O sorteio é no servidor.
--
-- Leve: 3 números no clube (pacotes guardados e 2 contadores de garantia).
-- A carta exclusiva ganha vira uma linha em auction_lots com rodada
-- NEGATIVA (round < 0, idx = nº da carta 0–11, valor 1): assim ela chega
-- sozinha ao elenco em todas as telas e Edge Functions que já leem as
-- cartas arrematadas (liga, copas, amistosos), na ordem de chegada.
-- Espelho das regras em lib/cards/exclusive.ts (PACK_RULES).
-- =====================================================================

alter table public.clubs add column if not exists packs  smallint not null default 3 check (packs between 0 and 999);
alter table public.clubs add column if not exists pity_i smallint not null default 0;
alter table public.clubs add column if not exists pity_f smallint not null default 0;

-- cartas exclusivas usam rodada negativa: 0–7 Ídolos, 8–11 Fenômenos
alter table public.auction_lots drop constraint if exists auction_lots_idx_check;
alter table public.auction_lots add constraint auction_lots_idx_check
  check ((round >= 0 and idx between 0 and 239) or (round < 0 and idx between 0 and 11));
create sequence if not exists public.exclusive_seq;

/* ----------------------------------------------------------- dar pacotes */

create or replace function public.give_packs(p_club uuid, p_n int) returns void
language sql security definer set search_path = public as $$
  update public.clubs set packs = least(999, packs + p_n) where id = p_club and p_n > 0
$$;
revoke all on function public.give_packs(uuid, int) from public, anon, authenticated;

-- fim de temporada: 1 pacote; acesso +1; título +1
create or replace function public.packs_on_season() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.give_packs(new.club_id, 1 + (case when new.move > 0 then 1 else 0 end) + (case when new.pos = 1 then 1 else 0 end));
  return null;
end $$;
drop trigger if exists packs_on_season on public.club_seasons;
create trigger packs_on_season after insert on public.club_seasons for each row execute function public.packs_on_season();

-- copa: vice 1, campeão 2
create or replace function public.packs_on_cup() returns trigger
language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if old.reach is not null or new.reach is null then return null; end if;
  select round(log(2, size))::int into total from public.cups where id = new.cup_id;
  perform public.give_packs(new.club_id, case when new.reach = total then 2 when new.reach = total - 1 then 1 else 0 end);
  return null;
end $$;
drop trigger if exists packs_on_cup on public.cup_entries;
create trigger packs_on_cup after update of reach on public.cup_entries for each row execute function public.packs_on_cup();

-- todas as missões do evento da semana resgatadas: 1
create or replace function public.packs_on_event() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.event_claims where club_id = new.club_id and week_start = new.week_start)
     = (select jsonb_array_length(t.missions) from public.events e join public.event_templates t on t.id = e.template where e.week_start = new.week_start) then
    perform public.give_packs(new.club_id, 1);
  end if;
  return null;
end $$;
drop trigger if exists packs_on_event on public.event_claims;
create trigger packs_on_event after insert on public.event_claims for each row execute function public.packs_on_event();

-- baú: a cada 7 dias seguidos, 1; conquista resgatada: 1 por conquista
create or replace function public.packs_on_club() returns trigger
language plpgsql as $$
begin
  if new.streak_day is distinct from old.streak_day and new.streak > 0 and new.streak % 7 = 0 then
    new.packs := least(999, new.packs + 1);
  end if;
  if new.achievements is distinct from old.achievements then
    new.packs := least(999, new.packs + bit_count((new.achievements & ~coalesce(old.achievements, 0))::bit(64))::int);
  end if;
  return new;
end $$;
drop trigger if exists packs_on_club on public.clubs;
create trigger packs_on_club before update of streak_day, achievements on public.clubs for each row execute function public.packs_on_club();

/* --------------------------------------------------------------- abrir */

-- Um prêmio por pacote. Garantia: Fenômeno no 100º pacote sem Fenômeno;
-- Ídolo no 40º sem nenhuma exclusiva. Nunca repete carta; com a coleção
-- completa o pacote paga mais moedas.
create or replace function public.open_pack() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.clubs;
  have int[];
  miss_i int[];
  miss_f int[];
  r double precision := random();
  pick text;
  card int;
  amt int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  select * into c from public.clubs where id = uid for update;
  if not found or c.squad is null then raise exception 'monte o elenco antes' using errcode = 'P0001'; end if;
  if c.packs < 1 then raise exception 'sem pacotes' using errcode = 'P0013'; end if;

  have := coalesce((select array_agg(idx) from public.auction_lots where best_club = uid and round < 0), '{}');
  miss_i := coalesce((select array_agg(i) from generate_series(0, 7) i where i <> all (have)), '{}');
  miss_f := coalesce((select array_agg(i) from generate_series(8, 11) i where i <> all (have)), '{}');

  if cardinality(miss_f) > 0 and c.pity_f + 1 >= 100 then pick := 'f';
  elsif c.pity_i + 1 >= 40 and cardinality(miss_i) > 0 then pick := 'i';
  elsif c.pity_i + 1 >= 40 and cardinality(miss_f) > 0 then pick := 'f';
  elsif r < 0.005 then pick := 'f';
  elsif r < 0.025 then pick := 'i';
  end if;
  -- sorteou um tipo já completo: tenta o outro
  if pick = 'f' and cardinality(miss_f) = 0 then pick := case when cardinality(miss_i) > 0 then 'i' end; end if;
  if pick = 'i' and cardinality(miss_i) = 0 then pick := case when cardinality(miss_f) > 0 then 'f' end; end if;

  if pick is null then
    amt := case when cardinality(miss_i) + cardinality(miss_f) = 0 then 300 + floor(random() * 301)::int
                  else 100 + floor(random() * 201)::int end;
    update public.clubs set packs = packs - 1, pity_i = pity_i + 1, pity_f = pity_f + 1, coins = coins + amt
     where id = uid;
    return jsonb_build_object('kind', 'coins', 'coins', amt, 'packs', c.packs - 1);
  end if;

  card := case when pick = 'f' then miss_f[1 + floor(random() * cardinality(miss_f))::int]
               else miss_i[1 + floor(random() * cardinality(miss_i))::int] end;
  insert into public.auction_lots (round, idx, best_club, best_amount, bids, ends_at)
  values (-nextval('public.exclusive_seq')::int, card, uid, 1, 0, now());
  update public.clubs set packs = packs - 1, pity_i = 0, pity_f = case when pick = 'f' then 0 else pity_f + 1 end
   where id = uid;
  return jsonb_build_object('kind', 'card', 'card', card, 'packs', c.packs - 1);
end $$;
revoke all on function public.open_pack() from public, anon;
grant execute on function public.open_pack() to authenticated;

/* ---------------------------------------- cartas exclusivas não são leilão */

CREATE OR REPLACE FUNCTION public.daily_progress(p_club uuid, p_day date)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with w as (
    select (p_day::timestamp at time zone 'America/Sao_Paulo') as a,
           ((p_day + 1)::timestamp at time zone 'America/Sao_Paulo') as b
  ), m as (
    select count(*) as games,
           count(*) filter (where (mp.kind = 0 and mp.result = 2) or (mp.kind = 1 and mp.advanced)) as wins,
           coalesce(sum(mp.gf), 0) as goals,
           count(*) filter (where mp.ga = 0) as clean_sheets,
           count(*) filter (where mp.big_win) as big_wins
      from public.match_points mp, w
     where mp.club_id = p_club and mp.played_at >= w.a and mp.played_at < w.b
  )
  select jsonb_build_object(
    'games', m.games, 'wins', m.wins, 'goals', m.goals, 'clean_sheets', m.clean_sheets, 'big_wins', m.big_wins,
    'lineups', (select count(*) from public.lineup_log l, w where l.club_id = p_club and l.at >= w.a and l.at < w.b),
    'changes', (select count(*) from public.match_changes c, w where c.club_id = p_club and c.created_at >= w.a and c.created_at < w.b)
             + (select count(*) from public.cup_changes c, w where c.club_id = p_club and c.created_at >= w.a and c.created_at < w.b),
    -- lote que ele lidera agora, ou que arrematou e fechou hoje
    'auction', (select count(*) from public.auction_lots a, w
                 where a.round >= 0 and a.best_club = p_club and (a.ends_at > now() or (a.ends_at >= w.a and a.ends_at < w.b))))
  from m
$function$;
revoke all on function public.daily_progress(uuid, date) from public, anon, authenticated;
