-- =====================================================================
-- Prancheta — Loja de Fichas: só itens visuais (nada muda a força do time)
--
-- Fichas: moeda comprada com dinheiro (Mercado Pago), separada das moedas
-- do jogo. Compram itens visuais: cor do nome, selo, moldura do escudo.
-- Os 5 pacotes pagos trazem Fichas + um estilo de carta (moldura especial
-- para aplicar em qualquer carta do elenco). Conteúdo fixo e mostrado antes
-- da compra — nada de sorteio pago.
--
-- clubs.fichas       saldo
-- clubs.cosmetics    itens que o clube tem (bit = id do item, 1–63)
-- clubs.look         visual equipado: "cor.selo.moldura" (0 = nenhum)
-- clubs.card_styles  estilo por carta: "indice:item,indice:item"
-- payments           uma linha por pagamento aprovado (conferência/reembolso)
-- Espelho do catálogo em lib/cosmetics.ts.
-- =====================================================================

alter table public.clubs add column if not exists fichas integer not null default 0 check (fichas >= 0);
alter table public.clubs add column if not exists cosmetics bigint not null default 0;
alter table public.clubs add column if not exists look text not null default '0.0.0' check (look ~ '^[0-9]{1,2}\.[0-9]{1,2}\.[0-9]{1,2}$');
alter table public.clubs add column if not exists card_styles text not null default '' check (length(card_styles) <= 2000);

create table if not exists public.payments (
  id          text primary key,              -- id do pagamento no Mercado Pago
  club_id     uuid references public.clubs (id) on delete set null,
  pack        text not null,
  amount      numeric(10, 2) not null,
  status      text not null,
  created_at  timestamptz not null default now()
);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;

/* ------------------------------------------------------------ catálogo */

-- faixas de id: 1–9 cor do nome · 10–19 selo · 20–29 moldura do escudo · 30–39 estilo de carta
create or replace function public.cosmetic_kind(p_item int) returns text
language sql immutable as $$
  select case when p_item between 1 and 9 then 'cor' when p_item between 10 and 19 then 'selo'
              when p_item between 20 and 29 then 'moldura' when p_item between 30 and 39 then 'estilo' end
$$;

-- preço em Fichas (null = só vem em pacote)
create or replace function public.cosmetic_price(p_item int) returns int
language sql immutable as $$
  select case p_item
    when 1 then 300 when 2 then 300 when 3 then 300 when 4 then 300 when 5 then 800
    when 10 then 400 when 11 then 400 when 12 then 400 when 13 then 600
    when 20 then 500 when 21 then 500 when 22 then 700
  end
$$;

-- pacotes pagos: preço (R$), Fichas e itens (bits)
create or replace function public.pack_info(p_pack text) returns table (price numeric, fichas int, items bigint)
language sql immutable as $$
  select v.price, v.fichas, v.items from (values
    ('varzea',    4.90::numeric,  500, (1::bigint << 30)),
    ('acesso',    9.90::numeric, 1100, (1::bigint << 31)),
    ('seriea',   19.90::numeric, 2400, (1::bigint << 32) | (1::bigint << 6)),
    ('lendas',   34.90::numeric, 4500, (1::bigint << 33) | (1::bigint << 14)),
    ('fenomenal',49.90::numeric, 7000, (1::bigint << 34) | (1::bigint << 23))
  ) v(pack, price, fichas, items) where v.pack = p_pack
$$;

/* ---------------------------------------------------------- comprar e usar */

create or replace function public.buy_cosmetic(p_item int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.clubs;
  price int := public.cosmetic_price(p_item);
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if price is null then raise exception 'item indisponível' using errcode = '22023'; end if;
  select * into c from public.clubs where id = uid for update;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  if c.cosmetics & (1::bigint << p_item) <> 0 then raise exception 'já é seu' using errcode = 'P0012'; end if;
  if c.fichas < price then raise exception 'fichas insuficientes' using errcode = 'P0008'; end if;
  update public.clubs set fichas = fichas - price, cosmetics = cosmetics | (1::bigint << p_item) where id = uid;
  return jsonb_build_object('fichas', c.fichas - price);
end $$;
revoke all on function public.buy_cosmetic(int) from public, anon;
grant execute on function public.buy_cosmetic(int) to authenticated;

-- equipa cor, selo e moldura (0 = nenhum); só itens que o clube tem, cada um na sua faixa
create or replace function public.equip_look(p_cor int, p_selo int, p_moldura int) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  owned bigint;
  v text;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  select cosmetics into owned from public.clubs where id = uid;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  if (p_cor <> 0 and (public.cosmetic_kind(p_cor) is distinct from 'cor' or owned & (1::bigint << p_cor) = 0))
     or (p_selo <> 0 and (public.cosmetic_kind(p_selo) is distinct from 'selo' or owned & (1::bigint << p_selo) = 0))
     or (p_moldura <> 0 and (public.cosmetic_kind(p_moldura) is distinct from 'moldura' or owned & (1::bigint << p_moldura) = 0)) then
    raise exception 'item inválido' using errcode = '22023';
  end if;
  v := p_cor || '.' || p_selo || '.' || p_moldura;
  update public.clubs set look = v where id = uid;
  return v;
end $$;
revoke all on function public.equip_look(int, int, int) from public, anon;
grant execute on function public.equip_look(int, int, int) to authenticated;

-- estilo de uma carta do elenco (0 = tira)
create or replace function public.set_card_style(p_card int, p_style int) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.clubs;
  parts text[];
  v text;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_card not between 0 and 1295 then raise exception 'carta inválida' using errcode = '22023'; end if;
  select * into c from public.clubs where id = uid for update;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;
  if p_style <> 0 and (public.cosmetic_kind(p_style) is distinct from 'estilo' or c.cosmetics & (1::bigint << p_style) = 0) then
    raise exception 'estilo inválido' using errcode = '22023';
  end if;
  select coalesce(array_agg(x), '{}') into parts
    from unnest(string_to_array(nullif(c.card_styles, ''), ',')) x
   where split_part(x, ':', 1)::int <> p_card;
  if p_style <> 0 then parts := parts || (p_card || ':' || p_style); end if;
  v := array_to_string(parts, ',');
  update public.clubs set card_styles = v where id = uid;
  return v;
end $$;
revoke all on function public.set_card_style(int, int) from public, anon;
grant execute on function public.set_card_style(int, int) to authenticated;

/* -------------------------------------------------- pagamento aprovado */

-- chamada só pela Edge Function mp-webhook (service role), depois de conferir o
-- pagamento na API do Mercado Pago. Idempotente: o mesmo pagamento credita uma vez.
create or replace function public.credit_pack(p_payment text, p_club uuid, p_pack text, p_amount numeric, p_status text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  p record;
begin
  select * into p from public.pack_info(p_pack);
  if not found then raise exception 'pacote inválido' using errcode = '22023'; end if;
  if p_amount < p.price then raise exception 'valor menor que o do pacote' using errcode = '22023'; end if;
  insert into public.payments (id, club_id, pack, amount, status) values (p_payment, p_club, p_pack, p_amount, p_status)
  on conflict (id) do nothing;
  if not found then return false; end if;
  update public.clubs set fichas = fichas + p.fichas, cosmetics = cosmetics | p.items where id = p_club;
  return true;
end $$;
revoke all on function public.credit_pack(text, uuid, text, numeric, text) from public, anon, authenticated;
grant execute on function public.credit_pack(text, uuid, text, numeric, text) to service_role;

-- pagamento devolvido/estornado: anota (a conferência é manual, pelo painel)
create or replace function public.mark_payment(p_payment text, p_status text) returns void
language sql security definer set search_path = public as $$
  update public.payments set status = p_status where id = p_payment
$$;
revoke all on function public.mark_payment(text, text) from public, anon, authenticated;
grant execute on function public.mark_payment(text, text) to service_role;

/* ---------------------------------------------- ranking mostra o visual */

drop function if exists public.ranking(boolean, int);
create function public.ranking(p_week boolean default false, p_limit int default 50)
returns table (pos bigint, club_id uuid, name text, tag text, crest text, division smallint, score integer, wins integer, titles integer, cup_titles integer, seasons integer, me boolean, look text)
language sql stable security definer set search_path = public as $$
  with ranked as (
    select rank() over (order by s.score desc, s.division desc, s.titles + s.cup_titles desc, s.wins desc) as pos, s.*
      from public.club_scores(p_week) s
  )
  select r.pos, r.club_id, r.name, r.tag, r.crest, r.division, r.score, r.wins, r.titles, r.cup_titles, r.seasons, r.club_id = auth.uid(),
         (select c.look from public.clubs c where c.id = r.club_id)
    from ranked r
   where r.pos <= least(greatest(p_limit, 1), 100) or r.club_id = auth.uid()
   order by r.pos, r.name
$$;
revoke all on function public.ranking(boolean, int) from public, anon;
grant execute on function public.ranking(boolean, int) to authenticated;

drop function if exists public.friends_ranking(boolean);
create function public.friends_ranking(p_week boolean default false)
returns table (pos bigint, club_id uuid, name text, tag text, crest text, division smallint, score integer, wins integer, titles integer, cup_titles integer, seasons integer, me boolean, look text)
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
  select r.pos, r.club_id, r.name, r.tag, r.crest, r.division, r.score, r.wins, r.titles, r.cup_titles, r.seasons, r.club_id = auth.uid(),
         (select c.look from public.clubs c where c.id = r.club_id)
    from ranked r order by r.pos, r.name
$$;
revoke all on function public.friends_ranking(boolean) from public, anon;
grant execute on function public.friends_ranking(boolean) to authenticated;
