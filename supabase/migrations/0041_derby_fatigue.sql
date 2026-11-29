-- =====================================================================
-- Prancheta — clássico da rodada (+ cansaço, que é só cálculo no código)
--
-- Clássico: em cada rodada da liga, um jogo é o clássico (lib/league/core.ts,
-- derbyIndex: o jogo com mais técnicos reais entre os times mais próximos na
-- tabela). Vale pontos em dobro no ranking e +100 moedas para quem vencer.
-- O cansaço (FATIGUE_*) não guarda nada: sai das escalações já gravadas.
-- =====================================================================

alter table public.match_points add column if not exists derby boolean not null default false;

create or replace function public.record_rounds(p_kind smallint, p_ref bigint, p_tier smallint, p_rounds jsonb)
returns integer
language plpgsql security definer set search_path = public as $$
declare
  rd jsonb;
  n int := 0;
  r int;
begin
  if p_kind not in (0, 1) or jsonb_typeof(p_rounds) <> 'array' then raise exception 'inválido' using errcode = '22023'; end if;
  for rd in select * from jsonb_array_elements(p_rounds) loop
    r := (rd ->> 'round')::int;
    insert into public.scored_rounds (kind, ref_id, round) values (p_kind, p_ref, r) on conflict do nothing;
    if not found then continue; end if;
    insert into public.match_points (club_id, kind, ref_id, round, tier, result, gf, ga, big_win, advanced, derby, played_at)
    select (x ->> 'club_id')::uuid, p_kind, p_ref, r, p_tier,
           least(greatest((x ->> 'result')::int, 0), 2), least((x ->> 'gf')::int, 30), least((x ->> 'ga')::int, 30),
           coalesce((x ->> 'big_win')::boolean, false), coalesce((x ->> 'advanced')::boolean, false),
           p_kind = 0 and coalesce((x ->> 'derby')::boolean, false),
           (rd ->> 'played_at')::timestamptz
      from jsonb_array_elements(rd -> 'rows') x
     where exists (select 1 from public.clubs c where c.id = (x ->> 'club_id')::uuid)
    on conflict do nothing;
    -- quem venceu o clássico da rodada ganha moedas (uma vez: a rodada só é gravada uma vez)
    if p_kind = 0 then
      update public.clubs c set coins = coins + 100
        from jsonb_array_elements(rd -> 'rows') x
       where c.id = (x ->> 'club_id')::uuid and coalesce((x ->> 'derby')::boolean, false) and (x ->> 'result')::int = 2;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.record_rounds(smallint, bigint, smallint, jsonb) from public, anon, authenticated;
grant execute on function public.record_rounds(smallint, bigint, smallint, jsonb) to service_role;

-- ranking: o clássico vale o dobro
create or replace function public.club_scores(p_week boolean default false)
returns table(club_id uuid, name text, tag text, crest text, division smallint, score integer, wins integer, titles integer, cup_titles integer, seasons integer)
language sql stable security definer set search_path to 'public' as $function$
  with since as (
    select case when p_week then now() - interval '7 days' else '-infinity'::timestamptz end as t
  ), m as (     -- jogo a jogo
    select mp.club_id,
           sum(case when mp.kind = 0
                    then round(((case mp.result when 2 then 10 when 1 then 3 else 0 end) + (case when mp.big_win then 5 else 0 end))
                               * (case when mp.derby then 2 else 1 end) * division_mult(mp.tier))
                    else round((case when mp.advanced then 15 else 0 end) * cup_mult(mp.tier)) end)::int as pts,
           count(*) filter (where (mp.kind = 0 and mp.result = 2) or (mp.kind = 1 and mp.advanced))::int as wins
      from match_points mp, since
     where mp.played_at >= since.t
     group by mp.club_id
  ), s as (     -- bônus de fim de temporada
    select cs.club_id,
           sum(round(((case when cs.pos = 1 then 150 else 0 end) + (case when cs.move > 0 then 75 else 0 end)) * division_mult(cs.division)))::int as pts,
           count(*) filter (where cs.pos = 1)::int as titles,
           count(*)::int as seasons
      from club_seasons cs join leagues l on l.id = cs.league_id, since
     where l.closed_at is not null and l.closed_at >= since.t
     group by cs.club_id
  ), c as (     -- bônus de campeão de copa
    select e.club_id, sum(round(60 * cup_mult(cp.kind)))::int as pts, count(*)::int as cup_titles
      from cup_entries e join cups cp on cp.id = e.cup_id, since
     where cp.closed_at is not null and cp.closed_at >= since.t and e.reach >= round(log(2, cp.size))
     group by e.club_id
  ), all_clubs as (
    select cl.id, cl.name, cl.tag, cl.crest, cl.division,
           (coalesce(m.pts, 0) + coalesce(s.pts, 0) + coalesce(c.pts, 0))::int as score,
           coalesce(m.wins, 0) as wins,
           coalesce(s.titles, 0) as titles, coalesce(c.cup_titles, 0) as cup_titles, coalesce(s.seasons, 0) as seasons
      from clubs cl
      left join m on m.club_id = cl.id
      left join s on s.club_id = cl.id
      left join c on c.club_id = cl.id
     where cl.squad is not null
  )
  select id, name, tag, crest, division, score, wins, titles, cup_titles, seasons from all_clubs
$function$;
