/**
 * Economia do Prancheta — todos os números num lugar só.
 * Os valores que o banco usa estão espelhados em SQL (season_prize, cup_prize,
 * default de clubs.coins). Mudou aqui, mude lá (migração nova).
 *
 * Filosofia:
 *   • prêmios de liga e copa compram cartas Base boas (leilão a partir de 100);
 *   • Destaque (1.500) / Épica (5.000) / Especial (15.000) pedem paciência —
 *     juntar moedas nos eventos semanais, missões e baú;
 *   • moedas NÃO se compram: a Loja vende só itens visuais (Fichas, 0049_cosmetics.sql).
 *
 * Técnico ativo sem pagar nada, por semana: liga ~600 (3 temporadas) +
 * copas ~350 + eventos ~1.500 = ~2.400 → uma Destaque por semana, uma Épica
 * em ~2 semanas, uma Especial em ~6.
 */

/**
 * Presente de boas-vindas (uma vez por clube, existente ou novo): o lance numa
 * carta boa. Espelho de claim_gifts (0039_welcome_gift.sql).
 */
export const WELCOME_GIFT = 5000;

/** Moedas com que todo clube começa (dá para algumas cartas Base no 1º dia). */
export const START_COINS = 500;

/** Prêmio do 1º colocado por divisão (Várzea, D, C, B, A, Lendas). */
export const SEASON_PRIZE_BASE = [300, 350, 400, 500, 600, 700] as const;

/**
 * Prêmio de fim de temporada (espelho de season_prize no SQL):
 * cai em linha reta do 1º (100%) ao último (25%) e o campeão leva +50%.
 */
export function seasonPrize(division: number, pos: number, size = 10) {
  const base = SEASON_PRIZE_BASE[Math.min(Math.max(division, 0), 5)];
  return Math.round((base * (size - pos + 3)) / (size + 2)) + (pos === 1 ? Math.round(base / 2) : 0);
}

export function fmtPrice(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Editar o clube em Meu clube (espelho de club_edit_cost em 0046_club_edit.sql).
 * Uniforme e escudo são enfeite (baratos); sigla e nome mudam como o clube é
 * reconhecido na tabela, no leilão e no ranking (mais caros). Referência: um
 * técnico ativo ganha ~4.000 moedas por semana e uma carta Destaque custa 1.500.
 */
export const CLUB_EDIT_COSTS = { kit: 300, crest: 500, tag: 1000, name: 2000 } as const;
