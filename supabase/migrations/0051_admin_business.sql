-- =====================================================================
-- Prancheta — painel admin: aba "Negócio"
-- Vendas (Mercado Pago), Loja (Fichas, itens, cartas Mito), funil dos
-- Primeiros passos, convites e Pacotes de Recompensa. Só leitura, só admin.
-- =====================================================================

create or replace function public.admin_business() returns jsonb
language plpgsql stable security definer set search_path = public, auth as $$
declare
  clubs_n int;
begin
  perform public.assert_admin();
  select count(*) into clubs_n from public.clubs where squad is not null;
  return jsonb_build_object(
    'sales', jsonb_build_object(
      'total',    coalesce((select sum(amount) from public.payments where status = 'approved'), 0),
      'd1',       coalesce((select sum(amount) from public.payments where status = 'approved' and created_at > now() - interval '1 day'), 0),
      'd7',       coalesce((select sum(amount) from public.payments where status = 'approved' and created_at > now() - interval '7 days'), 0),
      'd30',      coalesce((select sum(amount) from public.payments where status = 'approved' and created_at > now() - interval '30 days'), 0),
      'count',    (select count(*) from public.payments where status = 'approved'),
      'buyers',   (select count(distinct club_id) from public.payments where status = 'approved'),
      'refunds',  (select count(*) from public.payments where status in ('refunded', 'charged_back')),
      'refunded', coalesce((select sum(amount) from public.payments where status in ('refunded', 'charged_back')), 0),
      'by_pack',  coalesce((select jsonb_agg(jsonb_build_object('pack', pack, 'n', n, 'amount', amt) order by amt desc)
                              from (select pack, count(*) n, sum(amount) amt from public.payments where status = 'approved' group by pack) x), '[]'::jsonb),
      'days',     coalesce((select jsonb_agg(jsonb_build_object('day', d::date, 'amount', coalesce(x.amt, 0), 'n', coalesce(x.n, 0)) order by d)
                              from generate_series((now() at time zone 'America/Sao_Paulo')::date - 13, (now() at time zone 'America/Sao_Paulo')::date, interval '1 day') d
                              left join (select (created_at at time zone 'America/Sao_Paulo')::date as dia, sum(amount) amt, count(*) n
                                           from public.payments where status = 'approved' group by 1) x on x.dia = d::date), '[]'::jsonb),
      'last',     coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'pack', p.pack, 'amount', p.amount, 'status', p.status, 'at', p.created_at,
                                                             'club_id', p.club_id, 'name', c.name, 'tag', c.tag, 'email', u.email) order by p.created_at desc)
                              from (select * from public.payments order by created_at desc limit 30) p
                              left join public.clubs c on c.id = p.club_id left join auth.users u on u.id = p.club_id), '[]'::jsonb)
    ),
    'store', jsonb_build_object(
      'clubs', clubs_n,
      'fichas', coalesce((select sum(fichas) from public.clubs), 0),
      'with_items', (select count(*) from public.clubs where cosmetics <> 0),
      'equipped', (select count(*) from public.clubs where look <> '0.0.0'),
      'styled_cards', coalesce((select sum(cardinality(string_to_array(nullif(card_styles, ''), ','))) from public.clubs), 0),
      'mitos', (select count(*) from public.auction_lots where round < 0 and idx >= 12)
    ),
    'funnel', jsonb_build_object(
      'accounts', (select count(*) from auth.users),
      'clubs', (select count(*) from public.clubs),
      'squad', clubs_n,
      'steps', (select jsonb_agg((select count(*) from public.clubs where squad is not null and steps & (1 << b) <> 0) order by b) from generate_series(0, 5) b),
      'all_steps', (select count(*) from public.clubs where squad is not null and steps & 63 = 63),
      'final', (select count(*) from public.clubs where steps & 4096 <> 0)
    ),
    'referrals', jsonb_build_object(
      'invited', (select count(*) from public.clubs where referred_by is not null),
      'paid', (select count(*) from public.clubs where referral_paid_at is not null),
      'top', coalesce((select jsonb_agg(jsonb_build_object('club_id', r.id, 'name', r.name, 'tag', r.tag, 'invited', r.n, 'paid', r.p) order by r.n desc, r.p desc)
                         from (select i.id, i.name, i.tag, count(*) n, count(*) filter (where c.referral_paid_at is not null) p
                                 from public.clubs c join public.clubs i on i.id = c.referred_by group by i.id, i.name, i.tag order by n desc limit 8) r), '[]'::jsonb)
    ),
    'packs', jsonb_build_object(
      'unopened', coalesce((select sum(packs) from public.clubs), 0),
      'idolos', (select count(*) from public.auction_lots where round < 0 and idx between 0 and 7),
      'fenomenos', (select count(*) from public.auction_lots where round < 0 and idx between 8 and 11)
    )
  );
end $$;
revoke all on function public.admin_business() from public, anon;
grant execute on function public.admin_business() to authenticated;
