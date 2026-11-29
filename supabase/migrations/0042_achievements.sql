-- =====================================================================
-- Prancheta — conquistas
--
-- 20 conquistas com prêmio em moedas (uma vez cada). O progresso sai do que o
-- banco já guarda (match_points, club_seasons, cup_entries, auction_lots,
-- friendlies, clubs). Guardamos só quais já foram resgatadas: 1 bigint por
-- clube (bits). Espelho dos textos: lib/achievements.ts.
-- =====================================================================

alter table public.clubs add column if not exists achievements bigint not null default 0;

-- [id, métrica, alvo, prêmio] (textos e ícones ficam no app)
create or replace function public.achievement_defs() returns jsonb
language sql immutable as $$
  select '[
    {"metric":"games","target":1,"reward":30},
    {"metric":"wins","target":1,"reward":50},
    {"metric":"wins","target":10,"reward":150},
    {"metric":"wins","target":50,"reward":400},
    {"metric":"goals","target":50,"reward":150},
    {"metric":"goals","target":200,"reward":400},
    {"metric":"big_wins","target":1,"reward":80},
    {"metric":"clean_sheets","target":10,"reward":200},
    {"metric":"derby_wins","target":1,"reward":100},
    {"metric":"promotions","target":1,"reward":200},
    {"metric":"titles","target":1,"reward":300},
    {"metric":"division","target":4,"reward":500},
    {"metric":"division","target":5,"reward":800},
    {"metric":"cup_titles","target":1,"reward":300},
    {"metric":"cards","target":1,"reward":80},
    {"metric":"cards","target":10,"reward":300},
    {"metric":"facilities","target":5,"reward":150},
    {"metric":"facility_max","target":5,"reward":300},
    {"metric":"streak","target":7,"reward":200},
    {"metric":"friendlies","target":1,"reward":80}
  ]'::jsonb
$$;

create or replace function public.achievement_stats(p_club uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with mp as (
    select count(*) as games,
           count(*) filter (where (kind = 0 and result = 2) or (kind = 1 and advanced)) as wins,
           coalesce(sum(gf), 0) as goals,
           count(*) filter (where big_win) as big_wins,
           count(*) filter (where ga = 0) as clean_sheets,
           count(*) filter (where derby and result = 2) as derby_wins
      from public.match_points where club_id = p_club
  ), cs as (
    select count(*) filter (where pos = 1) as titles, count(*) filter (where move > 0) as promotions, coalesce(max(division), 0) as division
      from public.club_seasons where club_id = p_club
  ), c as (select * from public.clubs where id = p_club)
  select jsonb_build_object(
    'games', mp.games, 'wins', mp.wins, 'goals', mp.goals, 'big_wins', mp.big_wins, 'clean_sheets', mp.clean_sheets,
    'derby_wins', mp.derby_wins, 'titles', cs.titles, 'promotions', cs.promotions,
    'division', greatest(cs.division, c.division),
    'cup_titles', (select count(*) from public.cup_entries e join public.cups cp on cp.id = e.cup_id
                    where e.club_id = p_club and cp.closed_at is not null and e.reach >= round(log(2, cp.size))),
    'cards', (select count(*) from public.auction_lots where best_club = p_club and ends_at < now()),
    'facilities', (select coalesce(sum(x), 0) from unnest(c.facilities) x),
    'facility_max', (select coalesce(max(x), 0) from unnest(c.facilities) x),
    'streak', case when c.streak_day >= public.game_day() - 1 then c.streak else 0 end,
    'friendlies', (select count(*) from public.friendlies f
                    where (f.host = p_club or f.guest = p_club) and f.accepted_at is not null and f.kickoff < now()))
  from mp, cs, c
$$;
revoke all on function public.achievement_stats(uuid) from public, anon, authenticated;

create or replace function public.my_achievements() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'defs', public.achievement_defs(),
    'stats', public.achievement_stats(auth.uid()),
    'claimed', (select achievements from public.clubs where id = auth.uid()))
$$;
revoke all on function public.my_achievements() from public, anon;
grant execute on function public.my_achievements() to authenticated;

create or replace function public.claim_achievement(p_id smallint) returns integer
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  d jsonb;
  have int;
  bit bigint;
  reward int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  d := public.achievement_defs() -> p_id;
  if d is null then raise exception 'conquista inválida' using errcode = '22023'; end if;
  have := coalesce((public.achievement_stats(uid) ->> (d ->> 'metric'))::int, 0);
  if have < (d ->> 'target')::int then raise exception 'conquista incompleta' using errcode = 'P0011'; end if;
  bit := (1::bigint) << p_id;
  reward := (d ->> 'reward')::int;
  update public.clubs set achievements = achievements | bit, coins = coins + reward
   where id = uid and achievements & bit = 0;
  if not found then raise exception 'recompensa já resgatada' using errcode = 'P0012'; end if;
  return reward;
end $$;
revoke all on function public.claim_achievement(smallint) from public, anon;
grant execute on function public.claim_achievement(smallint) to authenticated;
