import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLeagueData, derbyIndex, teamAt, type LeagueClub, type LeagueRow } from "@/lib/league/core";

function league(start: number, humans: { slot: number; id: string }[]) {
  const lg: LeagueRow = { id: 905, division: 0, size: 10, rounds: 18, starts_at: new Date(start).toISOString(), ends_at: new Date(start + 40 * 3600_000).toISOString(), closed_at: null, final: null };
  const rounds = Array.from({ length: 18 }, (_, i) => ({ round: i + 1, kickoff: new Date(start + i * 7200_000).toISOString() }));
  const clubs: LeagueClub[] = humans.map((h) => ({ id: h.id, name: `T${h.slot}`, tag: `T${h.slot}`, crest: "0.1.3.11.0.5", kit: "1.11.0.5", squad: "1:21021021021012", league_slot: h.slot, joined_round: 1, xp: null }));
  return buildLeagueData({ league: lg, rounds, clubs, logs: [], changes: [] });
}
const mine = (d: ReturnType<typeof league>, r: number, slot: number) => d.fixtures[r - 1].findIndex((f) => f.home === slot || f.away === slot);

test("clássico: com um técnico só na liga, o jogo dele não é clássico toda rodada", () => {
  const d = league(Date.UTC(2026, 11, 2, 11), [{ slot: 6, id: "c0ffee00-0000-4000-8000-0000000000aa" }]);
  let derbies = 0;
  for (let r = 1; r <= 18; r++) {
    const i = derbyIndex(d, r);
    assert.ok(i >= 0 && i < 5);
    if (i === mine(d, r, 6)) derbies++;
  }
  assert.ok(derbies < 9, `clássicos do técnico: ${derbies}/18`);
});

test("clássico: técnico contra técnico tem prioridade", () => {
  const d = league(Date.UTC(2026, 11, 2, 11), [
    { slot: 2, id: "c0ffee00-0000-4000-8000-0000000000b1" },
    { slot: 7, id: "c0ffee00-0000-4000-8000-0000000000b2" },
  ]);
  for (let r = 1; r <= 18; r++) {
    const f = d.fixtures[r - 1].find((x) => [x.home, x.away].includes(2) && [x.home, x.away].includes(7));
    if (!f) continue;
    const i = derbyIndex(d, r);
    const m = d.fixtures[r - 1][i];
    assert.ok(!teamAt(d, m.home, r).bot && !teamAt(d, m.away, r).bot, `rodada ${r}`);
  }
});

test("clássico: rodadas antigas mantêm a regra antiga (pontos já gravados)", () => {
  const d = league(Date.UTC(2026, 10, 29, 11), [{ slot: 6, id: "c0ffee00-0000-4000-8000-0000000000aa" }]);
  assert.equal(derbyIndex(d, 1), mine(d, 1, 6));
});
