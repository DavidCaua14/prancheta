import assert from "node:assert/strict";
import { test } from "node:test";
import { lotCard, wonAt } from "@/lib/auction/lots";
import { evolveCard, potentialOf } from "@/lib/cards/evolution";
import { EXCLUSIVES, exclusiveCard, ownedExclusives } from "@/lib/cards/exclusive";
import { clubCards } from "@/lib/cards/squad";
import { CARD_TIERS } from "@/lib/game-config";

test("12 exclusivas: 8 Ídolos e 4 Fenômenos, overall na faixa da raridade", () => {
  assert.equal(EXCLUSIVES.length, 12);
  assert.equal(EXCLUSIVES.filter((d) => d.tier === "idolo").length, 8);
  EXCLUSIVES.forEach((d, i) => {
    assert.equal(d.id, i);
    const [lo, hi] = CARD_TIERS[d.tier].startOverall;
    assert.ok(d.overall >= lo && d.overall <= hi, d.name);
    const c = exclusiveCard(d.id);
    assert.equal(c.overall, d.overall);
    assert.equal(c.stats.length, 6);
    assert.ok(c.stats.every((s) => s.value >= 40 && s.value <= 99));
  });
  assert.equal(new Set(EXCLUSIVES.map((d) => d.name)).size, 12);
});

test("exclusiva já vem no máximo e o XP não muda nada", () => {
  const c = exclusiveCard(11);
  assert.equal(c.level, CARD_TIERS.fenomeno.maxLevel);
  assert.deepEqual(evolveCard(c, 5000), c);
  assert.equal(potentialOf(c).maxOverall, c.overall);
});

test("rodada negativa no leilão = carta exclusiva, na ordem de chegada", () => {
  assert.equal(lotCard(-7, 3).name, EXCLUSIVES[3].name);
  const won = [
    { round: 100, idx: 2, ends_at: "2026-11-30T10:00:00Z" },
    { round: -1, idx: 9, ends_at: "2026-11-30T09:00:00Z" },
  ];
  assert.deepEqual(wonAt(won, Date.parse("2026-11-30T09:30:00Z")).map((w) => w.idx), [9]);
  assert.deepEqual([...ownedExclusives(won)], [9]);
  const cards = clubCards("clube-teste", "1:00000000000000", null, won);
  assert.equal(cards.length, 16);
  assert.equal(cards[14].name, "Vendaval");
  assert.equal(cards[15].tier !== "fenomeno", true);
});

test("cartas Mito: força de Fenômeno, nível máximo e pacotes com conteúdo fixo", async () => {
  const { MITOS } = await import("@/lib/cards/exclusive");
  const { CARD_PACKS } = await import("@/lib/cosmetics");
  for (const m of MITOS) {
    const c = exclusiveCard(m.id);
    assert.equal(c.tier, "mito");
    assert.ok(c.overall >= 95 && c.overall <= CARD_TIERS.fenomeno.maxOverall, m.name);
    assert.equal(evolveCard(c, 9999).overall, c.overall);
  }
  assert.equal(lotCard(-99, 12).name, "Tufão Lacerda");
  const ids = new Set(MITOS.map((m) => m.id));
  for (const p of CARD_PACKS) assert.ok((p.cards ?? []).length > 0 && p.cards!.every((i) => ids.has(i)), p.id);
  const s = [...CARD_PACKS].sort((a, b) => a.price - b.price);
  assert.ok(s[0].price < 5, "tem pacote barato");
});
