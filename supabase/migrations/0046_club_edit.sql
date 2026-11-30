-- =====================================================================
-- Prancheta — editar o clube (nome, sigla, escudo e uniforme) pagando moedas
--
-- Antes: escudo e uniforme podiam ser trocados de graça direto na tabela, e
-- nome/sigla não podiam mudar. Agora tudo passa por edit_club(), que cobra
-- (espelho de CLUB_EDIT_COSTS em lib/economy.ts):
--   uniforme 300 · escudo 500 · sigla 1.000 · nome 2.000
-- Só cobra o que de fato mudou; várias mudanças de uma vez somam.
-- =====================================================================

-- o app não altera mais escudo/uniforme direto (continua podendo squad e lineup)
revoke update (crest, kit) on public.clubs from authenticated;

create or replace function public.club_edit_cost(p_what text) returns int
language sql immutable as $$
  select case p_what when 'kit' then 300 when 'crest' then 500 when 'tag' then 1000 when 'name' then 2000 else 0 end
$$;

-- campos nulos = não muda. Devolve o custo e as moedas que sobraram.
create or replace function public.edit_club(p_name text, p_tag text, p_crest text, p_kit text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  c public.clubs;
  n text := nullif(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), '');
  t text := nullif(upper(btrim(coalesce(p_tag, ''))), '');
  cost int := 0;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  select * into c from public.clubs where id = uid for update;
  if not found then raise exception 'clube não encontrado' using errcode = 'P0002'; end if;

  -- trocar só maiúsculas/minúsculas do nome também é troca de nome
  if n is not null and n is distinct from c.name then cost := cost + public.club_edit_cost('name'); else n := c.name; end if;
  if t is not null and t is distinct from c.tag then cost := cost + public.club_edit_cost('tag'); else t := c.tag; end if;
  if p_crest is not null and p_crest is distinct from c.crest then cost := cost + public.club_edit_cost('crest'); else p_crest := c.crest; end if;
  if p_kit is not null and p_kit is distinct from c.kit then cost := cost + public.club_edit_cost('kit'); else p_kit := c.kit; end if;

  if cost = 0 then return jsonb_build_object('cost', 0, 'coins', c.coins); end if;
  if c.coins < cost then raise exception 'moedas insuficientes' using errcode = 'P0008'; end if;

  -- formato e nome único: as regras da tabela (clubs_name_*, clubs_tag_fmt, clubs_crest_fmt, clubs_kit_fmt, clubs_name_unique)
  update public.clubs set name = n, tag = t, crest = p_crest, kit = p_kit, coins = coins - cost where id = uid;
  return jsonb_build_object('cost', cost, 'coins', c.coins - cost);
end $$;
revoke all on function public.edit_club(text, text, text, text) from public, anon;
grant execute on function public.edit_club(text, text, text, text) to authenticated;
