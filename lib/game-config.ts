/**
 * Regras de jogo compartilhadas entre cliente e servidor.
 * Mantidas em código (e não no banco) para economizar leituras:
 * o banco guarda só o que muda por usuário.
 */

export type CardTier = "base" | "destaque" | "epica" | "especial" | "idolo" | "fenomeno" | "mito";
/** Raridades que saem no leilão (as exclusivas só saem nos Pacotes de Recompensa). */
export type AuctionTier = Exclude<CardTier, "idolo" | "fenomeno" | "mito">;

export type TierInfo = {
  id: CardTier;
  label: string;
  /** Overall máximo que a carta pode alcançar evoluindo. */
  maxOverall: number;
  /** Faixa de overall com que a carta nasce. */
  startOverall: [number, number];
  /** Nível máximo de evolução. */
  maxLevel: number;
  /** Como o jogador consegue esse tipo de carta. */
  howToGet: string;
  /** Limite de cartas desse tipo por elenco (null = sem limite). */
  squadLimit: number | null;
};

export const CARD_TIERS: Record<CardTier, TierInfo> = {
  base: {
    id: "base",
    label: "Base",
    maxOverall: 70,
    startOverall: [45, 60],
    maxLevel: 10,
    howToGet: "Grátis na peneira e no leilão, a partir de 100 moedas",
    squadLimit: null,
  },
  destaque: {
    id: "destaque",
    label: "Destaque",
    maxOverall: 79,
    startOverall: [58, 68],
    maxLevel: 20,
    howToGet: "Leilão, a partir de 1.500 moedas",
    squadLimit: 8,
  },
  epica: {
    id: "epica",
    label: "Épica",
    maxOverall: 89,
    startOverall: [66, 76],
    maxLevel: 35,
    howToGet: "Leilão, a partir de 5.000 moedas",
    squadLimit: 4,
  },
  especial: {
    id: "especial",
    label: "Especial",
    maxOverall: 99,
    startOverall: [74, 84],
    maxLevel: 50,
    howToGet: "Leilão a cada 8 horas, a partir de 15.000 moedas",
    squadLimit: 2,
  },
  idolo: {
    id: "idolo",
    label: "Ídolo",
    maxOverall: 93,
    startOverall: [90, 93],
    maxLevel: 50,
    howToGet: "Exclusiva dos Pacotes de Recompensa: já vem no nível máximo",
    squadLimit: null,
  },
  fenomeno: {
    id: "fenomeno",
    label: "Fenômeno",
    maxOverall: 97,
    startOverall: [94, 97],
    maxLevel: 50,
    howToGet: "Exclusiva dos Pacotes de Recompensa, a mais rara: já vem no nível máximo",
    squadLimit: null,
  },
  mito: {
    id: "mito",
    label: "Mito",
    maxOverall: 97,
    startOverall: [95, 97],
    maxLevel: 50,
    howToGet: "Pacotes de cartas da Loja: a força de um Fenômeno, já no nível máximo",
    squadLimit: null,
  },
};

export const EXCLUSIVE_TIERS: CardTier[] = ["idolo", "fenomeno", "mito"];
export const isExclusiveTier = (t: CardTier | undefined) => t === "idolo" || t === "fenomeno" || t === "mito";

export const TIER_ORDER: AuctionTier[] = ["base", "destaque", "epica", "especial"];

export type Division = {
  id: string;
  name: string;
  short: string;
  description: string;
};

/** Pirâmide de divisões: todo novo clube começa na Várzea. */
export const DIVISIONS: Division[] = [
  { id: "varzea", name: "Várzea", short: "VAR", description: "Todo clube novo começa aqui. Terrão, rede furada e muita vontade." },
  { id: "serie-d", name: "Série D", short: "D", description: "Primeiro passo no futebol de verdade. Estádio pequeno, torcida fiel." },
  { id: "serie-c", name: "Série C", short: "C", description: "O leilão começa a pesar. Cartas Destaque fazem diferença." },
  { id: "serie-b", name: "Série B", short: "B", description: "Briga de cachorro grande pelo acesso." },
  { id: "serie-a", name: "Série A", short: "A", description: "A elite nacional. Cada rodada vale ouro." },
  { id: "liga-lendas", name: "Liga das Lendas", short: "★", description: "Só os melhores técnicos do servidor." },
];

export type Cup = { id: string; name: string; unlock: string; color: string; when: string };

export const CUPS: Cup[] = [
  { id: "copa-varzea", name: "Copa da Várzea", unlock: "Liberada desde o 1º dia", color: "var(--orange)", when: "Todo dia · aberta a todos" },
  { id: "copa-nacional", name: "Copa Nacional", unlock: "A partir da Série C", color: "var(--sky)", when: "Todo dia · a partir da Série C" },
  { id: "supercopa", name: "Supercopa", unlock: "Campeões de divisão", color: "var(--hot)", when: "Domingos · só campeões de divisão" },
  { id: "copa-lendas", name: "Copa das Lendas", unlock: "Liga das Lendas", color: "var(--sun)", when: "Sábados · só a Liga das Lendas" },
];
