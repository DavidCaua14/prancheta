-- =====================================================================
-- Prancheta — motivos para voltar todo dia (sem tabela nova)
--
-- 1. Baú diário com sequência: abre uma vez por dia (Brasília). Dias seguidos
--    pagam mais; o 7º é o maior; faltou um dia, volta ao 1º.
-- 2. Missões diárias: 3 por dia (fácil, média, difícil), sorteadas pela data
--    (iguais para todos). O progresso sai do que o banco já guarda: jogos
--    pontuados (match_points), escalações (lineup_log), mudanças ao vivo
--    (match_changes / cup_changes) e leilão (auction_lots).
-- 3. "Enquanto você estava fora": resumo desde a última visita.
--
-- Peso: 4 colunas no clube, sobrescritas a cada dia (o banco não cresce).
-- Espelho dos valores: lib/daily.ts.
-- =====================================================================

alter table public.clubs add column if not exists streak       smallint not null default 0;
alter table public.clubs add column if not exists streak_day   date;
alter table public.clubs add column if not exists daily_day    date;
alter table public.clubs add column if not exists daily_claims smallint not null default 0;  -- bits: missão 0, 1, 2

-- dia do jogo (Brasília)
create or replace function public.game_day(t timestamptz default now()) returns date
language sql stable as $$ select (t at time zone 'America/Sao_Paulo')::date $$;

/* ---------------------------------------------------------- missões */

-- as 3 missões de um dia: [{metric, target, reward, label}]
create or replace function public.daily_missions(p_day date) returns jsonb
language sql immutable as $$
  with pools as (
    select
      '[{"metric":"games","target":1,"reward":30,"label":"Jogue 1 partida (liga ou copa)"},
        {"metric":"lineups","target":1,"reward":30,"label":"Salve a escalação do seu time"},
        {"metric":"changes","target":1,"reward":30,"label":"Mexa no time durante um jogo ao vivo"}]'::jsonb as easy,
      '[{"metric":"wins","target":1,"reward":60,"label":"Vença 1 jogo"},
        {"metric":"goals","target":3,"reward":60,"label":"Marque 3 gols"},
        {"metric":"clean_sheets","target":1,"reward":60,"label":"Termine 1 jogo sem sofrer gol"},
        {"metric":"games","target":3,"reward":60,"label":"Jogue 3 partidas"}]'::jsonb as medium,
      '[{"metric":"wins","target":2,"reward":100,"label":"Vença 2 jogos"},
        {"metric":"big_wins","target":1,"reward":100,"label":"Vença por 3 gols de diferença"},
        {"metric":"goals","target":6,"reward":100,"label":"Marque 6 gols"},
        {"metric":"auction","target":1,"reward":100,"label":"Lidere ou arremate um lote no leilão"}]'::jsonb as hard
  ), d as (select (p_day - date '2026-01-01') as n)
  select jsonb_build_array(
    easy -> (n % jsonb_array_length(easy)),
    medium -> ((n * 7 + 3) % jsonb_array_length(medium)),
    hard -> ((n * 5 + 1) % jsonb_array_length(hard)))
  from pools, d
$$;

-- números do técnico no dia
create or replace function public.daily_progress(p_club uuid, p_day date) returns jsonb
language sql stable security definer set search_path = public as $$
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
                 where a.best_club = p_club and (a.ends_at > now() or (a.ends_at >= w.a and a.ends_at < w.b))))
  from m
$$;
revoke all on function public.daily_progress(uuid, date) from public, anon, authenticated;

/* ------------------------------------------------------------ baú */

-- prêmio do baú pelo dia da sequência (1..7, depois recomeça o ciclo)
create or replace function public.chest_reward(p_streak int) returns int
language sql immutable as $$
  select (array[50, 60, 70, 80, 100, 120, 300])[((greatest(p_streak, 1) - 1) % 7) + 1]
$$;

/* ------------------------------------------------------- leitura */

create or replace function public.my_daily() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.clubs;
  today date := public.game_day();
  -- sequência que vale hoje: continua se abriu ontem (ou hoje), senão recomeça
  live int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  select * into c from public.clubs where id = uid;
  if not found then return null; end if;
  live := case when c.streak_day in (today, today - 1) then c.streak else 0 end;
  return jsonb_build_object(
    'day', today,
    'ends_at', ((today + 1)::timestamp at time zone 'America/Sao_Paulo'),
    'missions', public.daily_missions(today),
    'progress', public.daily_progress(uid, today),
    'claimed', case when c.daily_day = today then c.daily_claims else 0 end,
    'chest', jsonb_build_object(
      'streak', live,
      'opened_today', c.streak_day = today,
      -- dia da sequência que o baú de hoje paga (se ainda não abriu)
      'next', case when c.streak_day = today then live else live + 1 end));
end $$;
revoke all on function public.my_daily() from public, anon;
grant execute on function public.my_daily() to authenticated;

/* ------------------------------------------------------- resgates */

create or replace function public.open_daily_chest() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := public.game_day();
  s int;
  reward int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  update public.clubs
     set streak = case when streak_day = today - 1 then streak + 1 else 1 end,
         streak_day = today
   where id = uid and squad is not null and streak_day is distinct from today
   returning streak into s;
  if not found then raise exception 'baú já aberto hoje' using errcode = 'P0021'; end if;
  reward := public.chest_reward(s);
  update public.clubs set coins = coins + reward where id = uid;
  return jsonb_build_object('streak', s, 'coins', reward);
end $$;
revoke all on function public.open_daily_chest() from public, anon;
grant execute on function public.open_daily_chest() to authenticated;

create or replace function public.claim_daily(p_index smallint) returns integer
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := public.game_day();
  m jsonb;
  have int;
  reward int;
  bit int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_index not between 0 and 2 then raise exception 'missão inválida' using errcode = '22023'; end if;
  m := public.daily_missions(today) -> p_index;
  have := coalesce((public.daily_progress(uid, today) ->> (m ->> 'metric'))::int, 0);
  if have < (m ->> 'target')::int then raise exception 'missão incompleta' using errcode = 'P0011'; end if;
  reward := (m ->> 'reward')::int;
  bit := 1 << p_index;
  update public.clubs
     set daily_claims = case when daily_day = today then daily_claims | bit else bit end,
         daily_day = today,
         coins = coins + reward
   where id = uid and (daily_day is distinct from today or daily_claims & bit = 0);
  if not found then raise exception 'recompensa já resgatada' using errcode = 'P0012'; end if;
  return reward;
end $$;
revoke all on function public.claim_daily(smallint) from public, anon;
grant execute on function public.claim_daily(smallint) to authenticated;

/* ------------------------------------- enquanto você estava fora */

-- jogos pontuados, renda em casa e lotes (round*1000+idx) desde p_since
create or replace function public.away_summary(p_since timestamptz, p_lots int[] default '{}') returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'matches', coalesce((select jsonb_agg(jsonb_build_object('kind', mp.kind, 'result', mp.result, 'gf', mp.gf, 'ga', mp.ga,
                                                             'advanced', mp.advanced, 'at', mp.played_at) order by mp.played_at)
                           from public.match_points mp
                          where mp.club_id = auth.uid() and mp.played_at > greatest(p_since, now() - interval '3 days')), '[]'::jsonb),
    'income', (select coalesce(sum(coins), 0) from public.home_income where club_id = auth.uid() and paid_at > p_since),
    'lots', coalesce((select jsonb_agg(jsonb_build_object('round', a.round, 'idx', a.idx, 'mine', a.best_club = auth.uid(),
                                                          'amount', a.best_amount, 'open', a.ends_at > now()))
                        from public.auction_lots a
                       where (a.round * 1000 + a.idx) = any (p_lots[1:24])), '[]'::jsonb),
    -- lotes que ele lidera agora (o aparelho guarda para conferir na próxima visita)
    'leading', coalesce((select jsonb_agg(a.round * 1000 + a.idx) from public.auction_lots a
                          where a.best_club = auth.uid() and a.ends_at > now()), '[]'::jsonb)
  )
$$;
revoke all on function public.away_summary(timestamptz, int[]) from public, anon;
grant execute on function public.away_summary(timestamptz, int[]) to authenticated;
