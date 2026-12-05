/**
 * Cartas exclusivas dos Pacotes de Recompensa: 8 Ídolos e 4 Fenômenos.
 *
 * Personagens ORIGINAIS do Prancheta (inspirados em estilos de jogo, não em
 * pessoas reais). Saem só de pacotes ganhos jogando — nunca com dinheiro — e
 * já vêm no nível e overall máximos (não evoluem).
 *
 * No banco a carta ganha é uma linha de auction_lots com rodada negativa e
 * idx = número da carta (0–11): ela entra no elenco como uma carta
 * arrematada, na ordem de chegada (ver 0045_packs.sql).
 */
import { FIELD_LABELS, GK_LABELS, PROFILES, hash32, rng, weighted, type BaseCard, type HairStyle, type Position } from "./generate";

export type ExclusiveDef = {
  id: number;
  tier: "idolo" | "fenomeno" | "mito";
  name: string;
  position: Position;
  overall: number;
  age: number;
  foot: "D" | "E";
  /** O estilo de jogo, para a carta e a coleção. */
  style: string;
  look: BaseCard["look"];
};

const look = (skin: string, hair: string, hairStyle: HairStyle, extra: Partial<BaseCard["look"]> = {}) => ({ skin, hair, hairStyle, beard: false, ...extra });

export const EXCLUSIVES: ExclusiveDef[] = [
  { id: 0, tier: "idolo", name: "Paredão Toledo", position: "GOL", overall: 91, age: 31, foot: "D", style: "Fecha o gol nos pênaltis", look: look("#c68b5e", "#1b1038", "cap", { beard: true }) },
  { id: 1, tier: "idolo", name: "Xerife Bastião", position: "ZAG", overall: 92, age: 30, foot: "D", style: "Líder, ganha todas pelo alto", look: look("#8d5a3b", "#1b1038", "bald", { beard: true, mustache: true }) },
  { id: 2, tier: "idolo", name: "Trator Linhares", position: "LD", overall: 90, age: 27, foot: "D", style: "Sobe e desce o jogo inteiro", look: look("#e9b98f", "#5a3418", "short", { headband: "#ff4f4f" }) },
  { id: 3, tier: "idolo", name: "Motorzinho", position: "VOL", overall: 91, age: 25, foot: "D", style: "Incansável, rouba todas", look: look("#a66a3f", "#1b1038", "afro", { headband: "#ffd23f" }) },
  { id: 4, tier: "idolo", name: "Pé de Seda", position: "MC", overall: 92, age: 28, foot: "E", style: "Passe perfeito de qualquer lugar", look: look("#f5d0b0", "#e0a526", "long") },
  { id: 5, tier: "idolo", name: "Maestro Juvêncio", position: "MEI", overall: 93, age: 29, foot: "D", style: "Camisa 10 clássico", look: look("#5b3a26", "#1b1038", "flattop", { mustache: true }) },
  { id: 6, tier: "idolo", name: "Faísca Nunes", position: "PE", overall: 92, age: 22, foot: "E", style: "O mais rápido do jogo", look: look("#c68b5e", "#2a1a10", "mohawk", { tips: "#ffd23f" }) },
  { id: 7, tier: "idolo", name: "Tico Bicicleta", position: "ATA", overall: 93, age: 24, foot: "D", style: "Gols de acrobacia", look: look("#8d5a3b", "#1b1038", "curly") },
  { id: 8, tier: "fenomeno", name: "Mão de Ferro", position: "GOL", overall: 96, age: 32, foot: "D", style: "Quase impossível de vencer", look: look("#e9b98f", "#2a1a10", "bald", { beard: true, headband: "#ffffff" }) },
  { id: 9, tier: "fenomeno", name: "Vendaval", position: "LE", overall: 94, age: 23, foot: "E", style: "Atravessa o campo sozinho", look: look("#a66a3f", "#1b1038", "long", { headband: "#3ec5ff" }) },
  { id: 10, tier: "fenomeno", name: "Cometa Arruda", position: "MEI", overall: 95, age: 26, foot: "E", style: "Drible e gol de longe", look: look("#f5d0b0", "#a83a1a", "mohawk", { tips: "#ff9d2e" }) },
  { id: 11, tier: "fenomeno", name: "Raio Moreira", position: "ATA", overall: 97, age: 25, foot: "D", style: "Artilheiro nato", look: look("#5b3a26", "#1b1038", "flattop", { headband: "#ffd23f" }) },
];

/**
 * Cartas Mito (ids 12+): vendidas nos pacotes de cartas da Loja, com conteúdo
 * fixo (a carta é mostrada antes da compra — nada de sorteio). Mesma força de
 * um Fenômeno, já no nível máximo, com visual próprio (preto, vermelho e ouro).
 * Coleção do mês: hoje fixa; para trocar, adicione novos ids e pacotes.
 */
export const MITOS: ExclusiveDef[] = [
  { id: 12, tier: "mito", name: "Tufão Lacerda", position: "ATA", overall: 97, age: 26, foot: "D", style: "Finaliza de qualquer jeito", look: look("#8d5a3b", "#1b1038", "flattop", { headband: "#d7263d" }) },
  { id: 13, tier: "mito", name: "Gigante Paiva", position: "GOL", overall: 96, age: 30, foot: "D", style: "Fecha o gol", look: look("#e9b98f", "#2a1a10", "short", { beard: true }) },
  { id: 14, tier: "mito", name: "Cérebro Antunes", position: "MEI", overall: 96, age: 28, foot: "E", style: "Enxerga o passe que ninguém vê", look: look("#c68b5e", "#1b1038", "curly", { mustache: true }) },
  { id: 15, tier: "mito", name: "Turbina Dantas", position: "PE", overall: 95, age: 22, foot: "E", style: "Arrancada que ninguém alcança", look: look("#5b3a26", "#1b1038", "mohawk", { tips: "#d7263d" }) },
  { id: 16, tier: "mito", name: "Rochedo Brandão", position: "ZAG", overall: 95, age: 29, foot: "D", style: "Ninguém passa", look: look("#a66a3f", "#1b1038", "bald", { beard: true }) },
  { id: 17, tier: "mito", name: "Motor Quaresma", position: "VOL", overall: 95, age: 25, foot: "D", style: "Corre o jogo inteiro", look: look("#f5d0b0", "#5a3418", "long", { headband: "#ffd23f" }) },
];

/** Regras dos pacotes (espelho de open_pack e dos gatilhos em 0045_packs.sql). */
export const PACK_RULES = {
  chance: { idolo: 0.02, fenomeno: 0.005 },
  /** Ídolo garantido no Nº pacote sem nenhuma exclusiva. */
  pityIdolo: 40,
  /** Fenômeno garantido no Nº pacote sem Fenômeno. */
  pityFenomeno: 100,
  coins: [100, 300] as const,
  /** Coleção completa: o pacote paga mais. */
  coinsComplete: [300, 600] as const,
};

/** Como se ganha pacote (só jogando). */
export const PACK_SOURCES: { label: string; packs: string }[] = [
  { label: "Terminar uma temporada da liga", packs: "1" },
  { label: "Subir de divisão / ser campeão da liga", packs: "+1 cada" },
  { label: "Vice-campeão de copa / campeão", packs: "1 / 2" },
  { label: "7º dia seguido do baú diário", packs: "1" },
  { label: "Todas as missões do evento da semana", packs: "1" },
  { label: "Cada conquista resgatada", packs: "1" },
];

export const isExclusiveLot = (round: number) => round < 0;

const cache = new Map<number, BaseCard>();

/** A carta exclusiva nº `id` (sempre igual em qualquer aparelho e no servidor). */
export function exclusiveCard(id: number): BaseCard {
  const hit = cache.get(id);
  if (hit) return hit;
  const d = EXCLUSIVES[id] ?? MITOS.find((m) => m.id === id) ?? EXCLUSIVES[0];
  const r = rng(hash32(`exclusiva:v1:${d.id}`));
  const prof = PROFILES[d.position];
  let raw = prof.off.map((o) => d.overall + o + Math.round((r() - 0.5) * 6));
  const shift = Math.round(d.overall - weighted(raw, prof.w));
  raw = raw.map((v) => Math.min(99, Math.max(40, v + shift)));
  const labels = d.position === "GOL" ? GK_LABELS : FIELD_LABELS;
  const card: BaseCard = {
    tier: d.tier,
    key: `X${d.id}`,
    seed: hash32(`exclusiva:${d.id}`),
    name: d.name,
    position: d.position,
    overall: d.overall,
    level: 50,
    age: d.age,
    foot: d.foot,
    stats: labels.map((label, i) => ({ label, value: raw[i] })),
    look: d.look,
    maxLevel: 50,
    potential: d.overall,
    grade: 1,
  };
  cache.set(id, card);
  return card;
}

/** Números das exclusivas que o clube tem (a partir das cartas arrematadas). */
export function ownedExclusives(won: readonly { round: number; idx: number }[] | null | undefined): Set<number> {
  return new Set((won ?? []).filter((w) => isExclusiveLot(w.round)).map((w) => w.idx));
}
