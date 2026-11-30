"use client";

/**
 * Cartão de resultado para compartilhar (1080 × 1350, formato de post).
 * Desenhado no aparelho com <canvas>: nada vai para o servidor.
 */
import type { MatchResult } from "@/lib/sim/engine";

export type CardTeam = { name: string; tag: string; crest: HTMLImageElement; squad: { name: string }[] };

export type CardInput = {
  title: string;
  home: CardTeam;
  away: CardTeam;
  result: MatchResult;
  /** ex.: "Pênaltis 4-3" */
  finalStatus?: string;
  /** lado do técnico (para o selo VITÓRIA/EMPATE/DERROTA) */
  mySide: 0 | 1 | null;
  /** faixa especial (ex.: "Clássico da rodada") */
  badge?: string;
  site: string;
  logo?: HTMLImageElement;
  stadium?: HTMLImageElement;
  fonts: { display: string; body: string };
};

const W = 1080;
const H = 1350;
const C = {
  ink: "#1b1038",
  night: "#1d1650",
  night2: "#2a2170",
  night3: "#362b8a",
  paper: "#fffaf0",
  cream: "#fff1d0",
  sun: "#ffd23f",
  grass: "#34c759",
  grass2: "#1f9a45",
  hot: "#ff4f8b",
  sky: "#3ec5ff",
  red: "#ff4545",
};

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Bloco cartoon: sombra sólida + contorno grosso. */
function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, shadow = 8, border = 5) {
  rr(ctx, x, y + shadow, w, h, r);
  ctx.fillStyle = C.ink;
  ctx.fill();
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = border;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/** Texto em 1–2 linhas centralizado (nomes de clube longos). */
function twoLines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  if (ctx.measureText(text).width <= max) {
    ctx.fillText(text, x, y);
    return;
  }
  const words = text.split(" ");
  let a = "";
  let i = 0;
  while (i < words.length && ctx.measureText(`${a} ${words[i]}`.trim()).width <= max) a = `${a} ${words[i++]}`.trim();
  if (!a) a = words[i++] ?? "";
  ctx.fillText(fit(ctx, a, max), x, y);
  ctx.fillText(fit(ctx, words.slice(i).join(" "), max), x, y + lh);
}

/** Texto com contorno e sombra (títulos estilo gibi). */
function shout(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill: string, stroke = C.ink, sw = 10, drop = 7) {
  ctx.lineJoin = "round";
  ctx.lineWidth = sw;
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.fillText(text, x, y + drop);
  ctx.strokeText(text, x, y + drop);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  ctx.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    const px = x + Math.cos(a) * r * 0.42;
    const py = y + Math.sin(a) * r * 0.42;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = C.ink;
  ctx.fill();
}

export async function drawResultCard(input: CardInput): Promise<HTMLCanvasElement> {
  const { result, home, away, fonts } = input;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  const D = (size: number) => `${size}px ${fonts.display}`;
  const B = (size: number, weight = 800) => `${weight} ${size}px ${fonts.body}`;

  /* ---------- fundo: noite + estádio + retícula ---------- */
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, C.night2);
  bg.addColorStop(1, C.night);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (input.stadium) {
    const s = input.stadium;
    const h = 640;
    const scale = Math.max(W / s.width, h / s.height);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(s, (W - s.width * scale) / 2, 0, s.width * scale, s.height * scale);
    ctx.globalAlpha = 1;
    const fade = ctx.createLinearGradient(0, 140, 0, h);
    fade.addColorStop(0, "rgba(42,33,112,0.2)");
    fade.addColorStop(1, C.night2);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, h + 2);
  }
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let y = 10; y < H; y += 22) for (let x = (y / 22) % 2 ? 21 : 10; x < W; x += 22) ctx.fillRect(x, y, 3, 3);

  /* ---------- topo: marca ---------- */
  if (input.logo) ctx.drawImage(input.logo, 60, 44, 92, 92);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = D(54);
  shout(ctx, "PRANCHETA", 168, 104, C.sun, C.ink, 9, 5);
  ctx.font = B(22);
  ctx.fillStyle = C.sky;
  ctx.fillText("F U T E B O L   M A N A G E R   O N L I N E", 170, 134);

  /* ---------- competição ---------- */
  ctx.font = B(30);
  const title = fit(ctx, input.title.toUpperCase(), 820);
  const tw = ctx.measureText(title).width + 64;
  block(ctx, (W - tw) / 2, 170, tw, 60, 30, C.cream, 6, 4);
  ctx.fillStyle = C.ink;
  ctx.textAlign = "center";
  ctx.fillText(title, W / 2, 211);
  let top = 250;
  if (input.badge) {
    ctx.font = B(26);
    const bw = ctx.measureText(input.badge.toUpperCase()).width + 56;
    block(ctx, (W - bw) / 2, 244, bw, 48, 24, C.hot, 5, 4);
    ctx.fillStyle = "#fff";
    ctx.fillText(input.badge.toUpperCase(), W / 2, 277);
    top = 300;
  }

  /* ---------- placar ---------- */
  const py = top + 14;
  const ph = 380;
  block(ctx, 50, py, W - 100, ph, 44, C.night3, 10, 6);
  // raios atrás do placar
  ctx.save();
  rr(ctx, 50, py, W - 100, ph, 44);
  ctx.clip();
  ctx.translate(W / 2, py + 180);
  for (let k = 0; k < 16; k++) {
    ctx.rotate(Math.PI / 8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-60, -700);
    ctx.lineTo(60, -700);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,210,63,0.08)";
    ctx.fill();
  }
  ctx.restore();

  const crestBox = 200;
  const cy = py + 34;
  const drawCrest = (img: HTMLImageElement, cx: number) => {
    const ratio = img.width && img.height ? img.width / img.height : 100 / 120;
    const h = crestBox;
    const w = h * ratio;
    ctx.save();
    ctx.shadowColor = C.ink;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(img, cx - w / 2, cy, w, h);
    ctx.restore();
  };
  drawCrest(home.crest, 230);
  drawCrest(away.crest, W - 230);
  ctx.font = B(38);
  ctx.fillStyle = "#fff";
  twoLines(ctx, home.name, 230, cy + crestBox + 56, 330, 42);
  twoLines(ctx, away.name, W - 230, cy + crestBox + 56, 330, 42);

  const [h, a] = result.score;
  ctx.font = D(140);
  shout(ctx, `${h}`, W / 2 - 84, py + 196, "#fff", C.ink, 14, 9);
  shout(ctx, `${a}`, W / 2 + 84, py + 196, "#fff", C.ink, 14, 9);
  ctx.font = D(64);
  shout(ctx, "×", W / 2, py + 172, C.sun, C.ink, 10, 6);
  ctx.font = B(28);
  const status = input.finalStatus && input.finalStatus !== "FIM" ? input.finalStatus : "FIM DE JOGO";
  const sw = ctx.measureText(status).width + 40;
  rr(ctx, (W - sw) / 2, py + 232, sw, 46, 12);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillStyle = C.sun;
  ctx.fillText(status, W / 2, py + 265);

  /* ---------- selo do resultado ---------- */
  if (input.mySide !== null) {
    const mine = input.mySide === 0 ? h : a;
    const theirs = input.mySide === 0 ? a : h;
    const pens = input.finalStatus?.match(/(\d+)\s*-\s*(\d+)/);
    let won = mine > theirs;
    let drew = mine === theirs;
    if (drew && pens) {
      const [ph1, ph2] = [Number(pens[1]), Number(pens[2])];
      won = (input.mySide === 0 ? ph1 : ph2) > (input.mySide === 0 ? ph2 : ph1);
      drew = false;
    }
    const label = won ? "VITÓRIA!" : drew ? "EMPATE" : "DERROTA";
    const fill = won ? C.grass : drew ? C.sun : C.red;
    ctx.save();
    ctx.translate(W / 2, py + ph + 6);
    ctx.rotate(-0.035);
    ctx.font = D(64);
    const lw = ctx.measureText(label).width + 90;
    block(ctx, -lw / 2, -50, lw, 96, 22, fill, 8, 6);
    ctx.textAlign = "center";
    // texto sempre branco com contorno escuro (tinta sobre tinta virava um borrão no EMPATE)
    shout(ctx, label, 0, 22, "#fff", C.ink, 8, 5);
    ctx.restore();
  }

  /* ---------- gols ---------- */
  const gyMin = py + ph + 74;
  const goals = result.events.filter((e) => e.type === "goal" || e.type === "penalty_goal");
  const col = (side: 0 | 1) =>
    goals
      .filter((e) => e.team === side)
      .map((e) => {
        const sq = side === 0 ? home.squad : away.squad;
        const who = e.player !== undefined ? (sq[e.player]?.name ?? "") : "";
        return `${e.extra ? `${e.minute}+${e.extra}` : e.minute}'  ${who}${e.type === "penalty_goal" ? " (pên.)" : ""}`;
      });
  const lines: [string[], string[]] = [col(0), col(1)];
  // estatísticas ficam embaixo, coladas no rodapé: os gols usam o espaço que sobra
  const STATS_H = 215;
  const statsY = H - 100 - 24 - STATS_H;
  const maxRows = Math.max(1, Math.floor((statsY - 24 - gyMin - 66) / 42));
  const rows = Math.min(maxRows, Math.max(lines[0].length, lines[1].length, 1));
  const gh = 66 + rows * 42;
  // centraliza o quadro de gols no espaço entre o selo e as estatísticas
  const gy = gyMin + Math.max(0, Math.round((statsY - 24 - gyMin - gh) / 2));
  block(ctx, 50, gy, W - 100, gh, 32, C.paper, 8, 5);
  ctx.font = B(24);
  ctx.fillStyle = "rgba(27,16,56,0.55)";
  ctx.textAlign = "center";
  ctx.fillText("GOLS", W / 2, gy + 44);
  ctx.beginPath();
  ctx.moveTo(W / 2, gy + 62);
  ctx.lineTo(W / 2, gy + gh - 20);
  ctx.strokeStyle = "rgba(27,16,56,0.12)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = B(30, 700);
  ctx.fillStyle = C.ink;
  lines.forEach((list, side) => {
    const shown = list.slice(0, rows);
    if (list.length > rows) shown[rows - 1] = `+${list.length - rows + 1} gols`;
    if (!list.length) {
      ctx.globalAlpha = 0.4;
      ctx.textAlign = side === 0 ? "right" : "left";
      ctx.fillText("—", side === 0 ? W / 2 - 34 : W / 2 + 34, gy + 96);
      ctx.globalAlpha = 1;
    }
    shown.forEach((t, k) => {
      const y = gy + 94 + k * 42;
      if (side === 0) {
        ctx.textAlign = "right";
        ctx.fillText(fit(ctx, t, 380), W / 2 - 62, y);
        ball(ctx, W / 2 - 38, y - 10, 12);
      } else {
        ball(ctx, W / 2 + 38, y - 10, 12);
        ctx.textAlign = "left";
        ctx.fillText(fit(ctx, t, 380), W / 2 + 62, y);
      }
    });
  });

  /* ---------- craque do jogo + estatísticas ---------- */
  const sy = statsY;
  let best: { side: 0 | 1; idx: number; note: number } | null = null;
  ([0, 1] as const).forEach((side) =>
    Object.entries(result.ratings[side]).forEach(([idx, note]) => {
      if (!best || note > best.note) best = { side, idx: Number(idx), note };
    }),
  );
  const stats = result.stats;
  const statRows: [string, number, number][] = [
    ["Finalizações", stats[0].shots, stats[1].shots],
    ["No gol", stats[0].onTarget, stats[1].onTarget],
    ["Escanteios", stats[0].corners, stats[1].corners],
  ];
  const sh = STATS_H;
  block(ctx, 50, sy, W - 100, sh, 32, C.night3, 8, 5);
  // posse
  ctx.textAlign = "left";
  ctx.font = B(24);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillText("POSSE DE BOLA", 90, sy + 44);
  const pos = Math.round(stats[0].possession);
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff";
  ctx.font = B(26);
  ctx.fillText(`${pos}%  ×  ${100 - pos}%`, W - 90, sy + 44);
  rr(ctx, 90, sy + 64, W - 180, 22, 11);
  ctx.fillStyle = C.hot;
  ctx.fill();
  rr(ctx, 90, sy + 64, Math.max(22, ((W - 180) * pos) / 100), 22, 11);
  ctx.fillStyle = C.sky;
  ctx.fill();
  rr(ctx, 90, sy + 64, W - 180, 22, 11);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  // números
  const cw = (W - 180) / 3;
  statRows.forEach(([label, x1, x2], k) => {
    const x = 90 + cw * k + cw / 2;
    ctx.textAlign = "center";
    ctx.font = D(44);
    ctx.fillStyle = "#fff";
    ctx.fillText(`${x1} × ${x2}`, x, sy + 138);
    ctx.font = B(22);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillText(label.toUpperCase(), x, sy + 166);
  });
  if (best) {
    const b = best as { side: 0 | 1; idx: number; note: number };
    const name = (b.side === 0 ? home.squad : away.squad)[b.idx]?.name ?? "";
    const tag = b.side === 0 ? home.tag : away.tag;
    ctx.font = B(25);
    const text = `CRAQUE DO JOGO: ${name} (${tag}) · nota ${b.note.toFixed(1).replace(".", ",")}`;
    ctx.fillStyle = C.sun;
    ctx.textAlign = "center";
    ctx.fillText(fit(ctx, text, W - 200), W / 2, sy + 200);
  }

  /* ---------- rodapé: convite ---------- */
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, H - 96, W, 96);
  ctx.fillStyle = C.sun;
  ctx.fillRect(0, H - 100, W, 6);
  ctx.textAlign = "center";
  ctx.font = B(28, 700);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText("Monte seu time e jogue grátis:", W / 2, H - 56);
  ctx.font = D(30);
  ctx.fillStyle = C.sun;
  ctx.fillText(input.site, W / 2, H - 20);

  return cv;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** SVG renderizado na tela → imagem (troca as cores em var(--x) pelos valores reais). */
export function svgToImage(svg: SVGSVGElement, size = 480): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const vb = clone.viewBox.baseVal;
  const ratio = vb && vb.width ? vb.width / vb.height : 100 / 120;
  clone.setAttribute("width", String(Math.round(size * ratio)));
  clone.setAttribute("height", String(size));
  clone.removeAttribute("class");
  let text = new XMLSerializer().serializeToString(clone);
  const root = getComputedStyle(document.documentElement);
  // valores reais das variáveis (fontes vêm com aspas: troca por aspas simples para não quebrar o atributo)
  text = text.replace(/var\((--[a-z0-9-]+)\)/gi, (_, name: string) =>
    (root.getPropertyValue(name).trim() || "#1b1038").replace(/"/g, "'").replace(/&/g, "&amp;").replace(/</g, "&lt;"),
  );
  // a imagem do escudo não enxerga a fonte do jogo: sigla em fonte grossa que todo aparelho tem
  text = text.replace(/font-family="[^"]*"/g, 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900"');
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`);
}
