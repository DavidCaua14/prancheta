-- =====================================================================
-- Prancheta — Primeiros passos (lista de tarefas do técnico novo)
--
-- clubs.steps (smallint, bits):
--   0–5  tarefa feita: 0 escalação · 1 treino · 2 primeiro jogo valendo ·
--        3 lance no leilão · 4 abrir um pacote · 5 adicionar um amigo
--   6–11 prêmio da tarefa resgatado (bit da tarefa + 6)
--   12   prêmio final resgatado · 13 lista dispensada
-- As tarefas são marcadas por gatilhos no que o jogo já grava (nenhuma
-- tabela nova). O treino roda só no aparelho: o app avisa (mark_training).
-- Prêmios: 50 moedas por tarefa e, com todas, 1 Pacote de Recompensa +
-- 200 moedas. Espelho em lib/steps.ts.
-- =====================================================================

alter table public.clubs add column if not exists steps smallint not null default 0;

create or replace function public.step_mark(p_club uuid, p_bit int) returns void
language sql security definer set search_path = public as $$
  update public.clubs set steps = steps | (1 << p_bit)::smallint where id = p_club and steps & (1 << p_bit) = 0
$$;
revoke all on function public.step_mark(uuid, int) from public, anon, authenticated;

-- escalação salva (0) e pacote aberto (4): no próprio clube
create or replace function public.steps_on_club() returns trigger
language plpgsql as $$
begin
  if new.lineup is distinct from old.lineup and new.lineup is not null then new.steps := new.steps | 1; end if;
  if new.packs < old.packs then new.steps := new.steps | 16; end if;
  return new;
end $$;
drop trigger if exists steps_on_club on public.clubs;
create trigger steps_on_club before update of lineup, packs on public.clubs for each row execute function public.steps_on_club();

-- primeiro jogo valendo pontos (2)
create or replace function public.steps_on_match() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.step_mark(new.club_id, 2);
  return null;
end $$;
drop trigger if exists steps_on_match on public.match_points;
create trigger steps_on_match after insert on public.match_points for each row execute function public.steps_on_match();

-- lance no leilão (3): quem passa a liderar um lote
create or replace function public.steps_on_bid() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.round >= 0 and new.best_club is not null and (tg_op = 'INSERT' or new.best_club is distinct from old.best_club) then
    perform public.step_mark(new.best_club, 3);
  end if;
  return null;
end $$;
drop trigger if exists steps_on_bid on public.auction_lots;
create trigger steps_on_bid after insert or update of best_club on public.auction_lots for each row execute function public.steps_on_bid();

-- amigo (5): enviar convite já conta; aceitar conta para os dois
create or replace function public.steps_on_friend() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.step_mark(new.requester, 5);
  if new.accepted_at is not null then perform public.step_mark(new.addressee, 5); end if;
  return null;
end $$;
drop trigger if exists steps_on_friend on public.friendships;
create trigger steps_on_friend after insert or update of accepted_at on public.friendships for each row execute function public.steps_on_friend();

-- quem já joga: marca o que dá para saber pelo que já está gravado
update public.clubs c set steps = c.steps
  | (case when c.lineup is not null then 1 else 0 end)
  | (case when exists (select 1 from public.match_points m where m.club_id = c.id) then 4 else 0 end)
  | (case when exists (select 1 from public.auction_lots a where a.best_club = c.id and a.round >= 0) then 8 else 0 end)
  | (case when exists (select 1 from public.auction_lots a where a.best_club = c.id and a.round < 0) then 16 else 0 end)
  | (case when exists (select 1 from public.friendships f where f.requester = c.id or (f.addressee = c.id and f.accepted_at is not null)) then 32 else 0 end);

/* ------------------------------------------------------------------ app */

create or replace function public.mark_training() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login necessário' using errcode = '28000'; end if;
  perform public.step_mark(auth.uid(), 1);
end $$;
revoke all on function public.mark_training() from public, anon;
grant execute on function public.mark_training() to authenticated;

-- resgata o prêmio de uma tarefa (0–5) ou o final (6). Devolve as moedas ganhas.
create or replace function public.claim_step(p_step int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  s int;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_step not between 0 and 6 then raise exception 'tarefa inválida' using errcode = '22023'; end if;
  select steps into s from public.clubs where id = uid for update;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  if p_step < 6 then
    if s & (1 << p_step) = 0 then raise exception 'tarefa incompleta' using errcode = 'P0011'; end if;
    if s & (1 << (p_step + 6)) <> 0 then raise exception 'já resgatado' using errcode = 'P0012'; end if;
    update public.clubs set steps = steps | (1 << (p_step + 6))::smallint, coins = coins + 50 where id = uid;
    return jsonb_build_object('coins', 50, 'packs', 0);
  end if;
  if s & 63 <> 63 then raise exception 'tarefa incompleta' using errcode = 'P0011'; end if;
  if s & 4096 <> 0 then raise exception 'já resgatado' using errcode = 'P0012'; end if;
  update public.clubs set steps = steps | 4096, coins = coins + 200, packs = least(999, packs + 1) where id = uid;
  return jsonb_build_object('coins', 200, 'packs', 1);
end $$;
revoke all on function public.claim_step(int) from public, anon;
grant execute on function public.claim_step(int) to authenticated;

create or replace function public.hide_steps() returns void
language sql security definer set search_path = public as $$
  update public.clubs set steps = steps | 8192 where id = auth.uid()
$$;
revoke all on function public.hide_steps() from public, anon;
grant execute on function public.hide_steps() to authenticated;
