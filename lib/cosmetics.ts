/**
 * Loja de Fichas — catálogo de itens visuais (espelho de 0049_cosmetics.sql:
 * cosmetic_price e pack_info). Nada aqui muda a força do time: só a aparência.
 *
 * ids: 1–9 cor do nome · 10–19 selo · 20–29 moldura do escudo · 30–39 estilo de carta.
 */
export type CosmeticKind = "cor" | "selo" | "moldura" | "estilo";
export type Cosmetic = { id: number; kind: CosmeticKind; name: string; price: number | null; desc: string };

export const COSMETICS: Cosmetic[] = [
  { id: 1, kind: "cor", name: "Dourado", price: 300, desc: "Nome em ouro" },
  { id: 2, kind: "cor", name: "Neon", price: 300, desc: "Verde que brilha" },
  { id: 3, kind: "cor", name: "Rosa choque", price: 300, desc: "Impossível não ver" },
  { id: 4, kind: "cor", name: "Gelo", price: 300, desc: "Frio como o artilheiro" },
  { id: 5, kind: "cor", name: "Arco-íris", price: 800, desc: "Cores que se mexem" },
  { id: 6, kind: "cor", name: "Brasa", price: null, desc: "Exclusiva do pacote Série A" },
  { id: 10, kind: "selo", name: "Coroa", price: 400, desc: "Para o rei da várzea" },
  { id: 11, kind: "selo", name: "Estrela", price: 400, desc: "Craque é craque" },
  { id: 12, kind: "selo", name: "Raio", price: 400, desc: "Contra-ataque fulminante" },
  { id: 13, kind: "selo", name: "Bola de fogo", price: 600, desc: "Time que não para" },
  { id: 14, kind: "selo", name: "Diamante", price: null, desc: "Exclusivo do pacote Lendas" },
  { id: 20, kind: "moldura", name: "Louros", price: 500, desc: "Escudo de campeão" },
  { id: 21, kind: "moldura", name: "Elétrica", price: 500, desc: "Escudo com faíscas" },
  { id: 22, kind: "moldura", name: "Chamas", price: 700, desc: "Escudo pegando fogo" },
  { id: 23, kind: "moldura", name: "Galáctica", price: null, desc: "Exclusiva do pacote Fenomenal" },
  { id: 30, kind: "estilo", name: "Bronze", price: null, desc: "Moldura de bronze polido" },
  { id: 31, kind: "estilo", name: "Prata", price: null, desc: "Moldura cromada" },
  { id: 32, kind: "estilo", name: "Ouro", price: null, desc: "Ouro com brilho que passa" },
  { id: 33, kind: "estilo", name: "Holográfico", price: null, desc: "Muda de cor conforme a luz" },
  { id: 34, kind: "estilo", name: "Galáctico", price: null, desc: "Espaço, estrelas e borda girando" },
];
export const cosmetic = (id: number) => COSMETICS.find((c) => c.id === id) ?? null;

export type PackId = "varzea" | "acesso" | "seriea" | "lendas" | "fenomenal" | "c-estreia" | "c-titular" | "c-craque" | "c-estrela" | "c-mito";
/** Pacote pago: conteúdo fixo. `cards` = cartas Mito (ids de lib/cards/exclusive.ts), `coins` = moedas do jogo. */
export type ShopPack = { id: PackId; name: string; price: number; fichas: number; items: number[]; coins?: number; cards?: number[]; tag?: string };

/** Os 5 pacotes pagos: conteúdo fixo, mostrado antes da compra. */
export const SHOP_PACKS: ShopPack[] = [
  { id: "varzea", name: "Pacote Várzea", price: 4.9, fichas: 500, items: [30] },
  { id: "acesso", name: "Pacote Acesso", price: 9.9, fichas: 1100, items: [31] },
  { id: "seriea", name: "Pacote Série A", price: 19.9, fichas: 2400, items: [32, 6], tag: "Mais escolhido" },
  { id: "lendas", name: "Pacote Lendas", price: 34.9, fichas: 4500, items: [33, 14] },
  { id: "fenomenal", name: "Pacote Fenomenal", price: 49.9, fichas: 7000, items: [34, 23], tag: "O mais bonito" },
];

/** Coleção do mês: pacotes de cartas Mito (fixa por enquanto; para trocar, mude a lista e pack_info no SQL). */
export const CARD_COLLECTION = { name: "Coleção de Lançamento", note: "Cartas Mito: a força de um Fenômeno, já no nível máximo" };
export const CARD_PACKS: ShopPack[] = [
  { id: "c-estreia", name: "Pacote Estreia", price: 2.9, cards: [16], fichas: 100, coins: 1000, items: [] },
  { id: "c-titular", name: "Pacote Titular", price: 6.9, cards: [15], fichas: 300, coins: 3000, items: [] },
  { id: "c-craque", name: "Pacote Craque", price: 12.9, cards: [17], fichas: 700, coins: 6000, items: [31] },
  { id: "c-estrela", name: "Pacote Estrela", price: 24.9, cards: [13, 14], fichas: 1500, coins: 12000, items: [32], tag: "Mais vendido" },
  { id: "c-mito", name: "Pacote Mito", price: 44.9, cards: [12, 13, 14], fichas: 3500, coins: 25000, items: [34], tag: "Melhor valor" },
];
export const ALL_PACKS: ShopPack[] = [...CARD_PACKS, ...SHOP_PACKS];

export type Look = { cor: number; selo: number; moldura: number };
export function parseLook(v: string | null | undefined): Look {
  const [cor, selo, moldura] = (v ?? "0.0.0").split(".").map((x) => Number(x) || 0);
  return { cor: cor ?? 0, selo: selo ?? 0, moldura: moldura ?? 0 };
}

/** Estilo de cada carta do elenco ("indice:item,..."). */
export function parseCardStyles(v: string | null | undefined): Map<number, number> {
  const m = new Map<number, number>();
  for (const p of (v ?? "").split(",")) {
    const [i, s] = p.split(":").map(Number);
    if (Number.isInteger(i) && Number.isInteger(s) && s >= 30 && s <= 39) m.set(i, s);
  }
  return m;
}

export const owns = (cosmetics: string | number | bigint | null | undefined, id: number) => {
  try {
    return (BigInt(cosmetics ?? 0) & (BigInt(1) << BigInt(id))) !== BigInt(0);
  } catch {
    return false;
  }
};

export function fmtBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
