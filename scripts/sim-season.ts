/**
 * Simulação de temporadas para conferir o equilíbrio: 10 times com elencos de
 * forças diferentes (do elenco inicial ao time cheio de cartas Mito) jogam a
 * liga em turno e returno (18 rodadas), várias vezes, com o motor do jogo.
 * Uso: npm run sim:season
 */
import { botTeam } from "@/lib/league/bots";
import { evolveSquad } from "@/lib/cards/evolution";
import { exclusiveCard } from "@/lib/cards/exclusive";
import { generateCard, hash32, type BaseCard } from "@/lib/cards/generate";
import { DRAFT_SLOTS, draftOption } from "@/lib/cards/squad";
import type { CardTier } from "@/lib/game-config";
import { simulate, type TeamInput } from "@/lib/sim/engine";
import { autoLineup, defaultLineup } from "@/lib/tactics/lineup";

const MAX_XP = 1_000_000;
const team = (name: string, squad: BaseCard[]): TeamInput => ({
  name,
  short: name.slice(0, 3).toUpperCase(),
  squad,
  lineup: autoLineup(defaultLineup(squad), squad),
  ai: true,
});
const draft = (id: string) => DRAFT_SLOTS.map((_, i) => draftOption(id, i, 0));
const tierSquad = (id: string, tier: CardTier) => DRAFT_SLOTS.map((s, i) => generateCard(hash32(`${id}:${i}`), s.positions[0], `${id}-${i}`, tier));
const maxed = (cards: BaseCard[]) => evolveSquad(cards, cards.map(() => MAX_XP));
const withMitos = (id: string, ids: number[]) => [...draft(id), ...ids.map((m) => exclusiveCard(m))];
const ovr = (t: TeamInput) => Math.round(t.lineup.xi.reduce((s, i) => s + t.squad[i].overall, 0) / 11);

// modo "liga <divisão> <perfil>": um técnico contra 9 times da CPU daquela divisão (como no jogo)
const MODE = process.argv[3];
const PROFILES: Record<string, () => BaseCard[]> = {
  novato: () => draft("novato"),
  evoluido: () => maxed(draft("veterano")),
  "1mito": () => withMitos("comprou1", [16]),
  "3mitos": () => withMitos("comprou3", [12, 13, 14]),
  especial: () => tierSquad("especial", "especial"),
};
const LEAGUE: TeamInput[] | null =
  MODE === "liga"
    ? [
        team(`Técnico (${process.argv[5] ?? "novato"})`, PROFILES[process.argv[5] ?? "novato"]()),
        ...Array.from({ length: 9 }, (_, k) => {
          const b = botTeam(7, k + 1, Number(process.argv[4] ?? 0));
          return { name: b.name, short: b.tag, squad: b.squad, lineup: b.lineup, ai: true };
        }),
      ]
    : null;

const TEAMS: TeamInput[] = LEAGUE ?? [
  team("Elenco inicial (Base nv 1)", draft("novato")),
  team("CPU da Várzea", botTeam(1, 3, 0).squad),
  team("Base no nível máximo", maxed(draft("veterano"))),
  team("CPU das Lendas", botTeam(1, 4, 5).squad),
  team("Destaque", tierSquad("destaque", "destaque")),
  team("Épica", tierSquad("epica", "epica")),
  team("Especial", tierSquad("especial", "especial")),
  team("Especial no nível máximo", maxed(tierSquad("especial2", "especial"))),
  team("Base + 3 Mitos", withMitos("comprou3", [12, 13, 14])),
  team("Base + 6 Mitos", withMitos("comprou6", [12, 13, 14, 15, 16, 17])),
];
// bots usam a escalação deles
if (!LEAGUE) {
  TEAMS[1].lineup = botTeam(1, 3, 0).lineup;
  TEAMS[3].lineup = botTeam(1, 4, 5).lineup;
}

const SEASONS = Number(process.argv[2] ?? 30);
const n = TEAMS.length;
const tot = TEAMS.map(() => ({ pts: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pos: 0, titles: 0 }));
let goals = 0, games = 0, homeW = 0, draws = 0;

for (let s = 0; s < SEASONS; s++) {
  const tab = TEAMS.map(() => ({ pts: 0, gd: 0, gf: 0 }));
  for (let h = 0; h < n; h++)
    for (let a = 0; a < n; a++) {
      if (h === a) continue;
      const r = simulate({ seed: hash32(`temporada:${s}:${h}:${a}`), home: TEAMS[h], away: TEAMS[a] });
      const [x, y] = r.score;
      goals += x + y; games++;
      if (x > y) homeW++; else if (x === y) draws++;
      for (const [i, f, c] of [[h, x, y], [a, y, x]] as const) {
        const t = tot[i];
        t.gf += f; t.ga += c;
        if (f > c) { t.w++; tab[i].pts += 3; t.pts += 3; } else if (f === c) { t.d++; tab[i].pts++; t.pts++; } else t.l++;
        tab[i].gd += f - c; tab[i].gf += f;
      }
    }
  const order = tab.map((t, i) => ({ ...t, i })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
  order.forEach((o, p) => { tot[o.i].pos += p + 1; if (p === 0) tot[o.i].titles++; });
}

const rows = TEAMS.map((t, i) => ({ t, ...tot[i], j: tot[i].w + tot[i].d + tot[i].l })).sort((a, b) => b.pts - a.pts);
console.log(`\n${SEASONS} temporadas × 18 rodadas (${games} jogos)\n`);
console.log("Time".padEnd(28) + "OVR  Pts/temp  V%   E%   D%   Gols/j  Sofr/j  Pos.méd  Títulos");
for (const r of rows) {
  const pct = (v: number) => `${Math.round((v / r.j) * 100)}%`.padEnd(5);
  console.log(
    r.t.name.padEnd(28) + String(ovr(r.t)).padEnd(5) + (r.pts / SEASONS).toFixed(1).padEnd(10) + pct(r.w) + pct(r.d) + pct(r.l) +
      (r.gf / r.j).toFixed(2).padEnd(8) + (r.ga / r.j).toFixed(2).padEnd(8) + (r.pos / SEASONS).toFixed(1).padEnd(9) + `${Math.round((r.titles / SEASONS) * 100)}%`,
  );
}
console.log(`\nMédia de gols por jogo: ${(goals / games).toFixed(2)} · vitória do mandante ${Math.round((homeW / games) * 100)}% · empates ${Math.round((draws / games) * 100)}%`);
