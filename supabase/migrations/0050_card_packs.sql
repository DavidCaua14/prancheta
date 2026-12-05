-- =====================================================================
-- Prancheta — pacotes de cartas pagos (cartas Mito)
--
-- Cada pacote tem conteúdo FIXO, mostrado antes da compra (sem sorteio):
-- cartas Mito (mesma força de um Fenômeno, já no nível máximo) + Fichas +
-- moedas + às vezes um estilo de carta. As cartas entram como as exclusivas
-- (auction_lots com rodada negativa; idx = id da carta, 12+ = Mito).
-- Espelho em lib/cosmetics.ts (CARD_PACKS) e lib/cards/exclusive.ts (MITOS).
-- =====================================================================

alter table public.auction_lots drop constraint if exists auction_lots_idx_check;
alter table public.auction_lots add constraint auction_lots_idx_check
  check ((round >= 0 and idx between 0 and 239) or (round < 0 and idx between 0 and 99));

drop function if exists public.pack_info(text);
create function public.pack_info(p_pack text) returns table (price numeric, fichas int, items bigint, coins int, cards int[])
language sql immutable as $$
  select v.price, v.fichas, v.items, v.coins, v.cards from (values
    ('varzea',    4.90::numeric,  500, (1::bigint << 30),                       0, '{}'::int[]),
    ('acesso',    9.90::numeric, 1100, (1::bigint << 31),                       0, '{}'::int[]),
    ('seriea',   19.90::numeric, 2400, (1::bigint << 32) | (1::bigint << 6),    0, '{}'::int[]),
    ('lendas',   34.90::numeric, 4500, (1::bigint << 33) | (1::bigint << 14),   0, '{}'::int[]),
    ('fenomenal',49.90::numeric, 7000, (1::bigint << 34) | (1::bigint << 23),   0, '{}'::int[]),
    ('c-estreia', 2.90::numeric,  100, 0::bigint,                            1000, '{16}'::int[]),
    ('c-titular', 6.90::numeric,  300, 0::bigint,                            3000, '{15}'::int[]),
    ('c-craque', 12.90::numeric,  700, (1::bigint << 31),                    6000, '{17}'::int[]),
    ('c-estrela',24.90::numeric, 1500, (1::bigint << 32),                   12000, '{13,14}'::int[]),
    ('c-mito',   44.90::numeric, 3500, (1::bigint << 34),                   25000, '{12,13,14}'::int[])
  ) v(pack, price, fichas, items, coins, cards) where v.pack = p_pack
$$;

create or replace function public.credit_pack(p_payment text, p_club uuid, p_pack text, p_amount numeric, p_status text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  p record;
  c int;
begin
  select * into p from public.pack_info(p_pack);
  if not found then raise exception 'pacote inválido' using errcode = '22023'; end if;
  if p_amount < p.price then raise exception 'valor menor que o do pacote' using errcode = '22023'; end if;
  insert into public.payments (id, club_id, pack, amount, status) values (p_payment, p_club, p_pack, p_amount, p_status)
  on conflict (id) do nothing;
  if not found then return false; end if;
  update public.clubs set fichas = fichas + p.fichas, cosmetics = cosmetics | p.items, coins = coins + p.coins where id = p_club;
  foreach c in array p.cards loop
    insert into public.auction_lots (round, idx, best_club, best_amount, bids, ends_at)
    values (-nextval('public.exclusive_seq')::int, c, p_club, 1, 0, now());
  end loop;
  return true;
end $$;
revoke all on function public.credit_pack(text, uuid, text, numeric, text) from public, anon, authenticated;
grant execute on function public.credit_pack(text, uuid, text, numeric, text) to service_role;
