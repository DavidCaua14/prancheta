import type { ReactNode } from "react";

/**
 * Medalhas das conquistas, desenhadas em SVG no estilo cartoon do jogo
 * (contorno grosso, cores chapadas, sem gradientes nem ids — várias na mesma
 * tela, inclusive em telas escondidas, sem conflito).
 *
 * Fita na cor do grupo (Em campo verde, Temporadas roxo/rosa, Clube azul),
 * metal pela dificuldade (bronze, prata, ouro) e um emblema próprio.
 */

const INK = "#1b1038";
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const s2 = { ...S, strokeWidth: 2.4 };

type Metal = "bronze" | "prata" | "ouro";
const METALS: Record<Metal, { ring: string; face: string; shade: string; rim: string }> = {
  bronze: { ring: "#c8743a", face: "#f0a868", shade: "#d98a4a", rim: "#8f4a1c" },
  prata: { ring: "#a9b3c9", face: "#e8edf7", shade: "#cbd3e4", rim: "#6f7a94" },
  ouro: { ring: "#f0a500", face: "#ffd23f", shade: "#ffbf1f", rim: "#b97a00" },
};

const RIBBONS: Record<string, [string, string]> = {
  "Em campo": ["#34c759", "#1f9a43"],
  Temporadas: ["#8b5cf6", "#ff4f8b"],
  Clube: ["#3ec5ff", "#2b8fd6"],
};

/** Bola de futebol pequena. */
const Ball = ({ x, y, r = 7 }: { x: number; y: number; r?: number }) => {
  // pentágono central + costuras até a borda (lê como bola, não como olho)
  const pt = (k: number, rr: number) => {
    const a = (Math.PI * 2 * k) / 5 - Math.PI / 2;
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as const;
  };
  const pent = [0, 1, 2, 3, 4].map((k) => pt(k, r * 0.36).map((v) => v.toFixed(1)).join(" ")).join(" L");
  const seams = [0, 1, 2, 3, 4].map((k) => {
    const [a, b] = pt(k, r * 0.36);
    const [c, d] = pt(k, r * 0.92);
    return `M${a.toFixed(1)} ${b.toFixed(1)} L${c.toFixed(1)} ${d.toFixed(1)}`;
  });
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" {...s2} />
      <path d={seams.join(" ")} stroke={INK} strokeWidth={Math.max(1, r * 0.12)} strokeLinecap="round" />
      <path d={`M${pent}Z`} fill={INK} />
    </g>
  );
};

const Star = ({ x, y, r, fill = "#fff" }: { x: number; y: number; r: number; fill?: string }) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" L");
  return <path d={`M${p}Z`} fill={fill} {...s2} />;
};

const Cup = ({ fill, x = 50, y = 66, k = 1 }: { fill: string; x?: number; y?: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-11 -14 Q-20 -14 -19 -6 Q-18 2 -9 3 M11 -14 Q20 -14 19 -6 Q18 2 9 3" fill="none" {...S} />
    <path d="M-13 -17 H13 Q14 4 0 9 Q-14 4 -13 -17Z" fill={fill} {...S} />
    <path d="M-3 9 H3 V15 H-3Z" fill={fill} {...s2} />
    <path d="M-10 15 H10 V21 H-10Z" fill="#8f4a1c" {...s2} />
    <path d="M-8 -13 Q-8 -3 -3 2" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
  </g>
);

const EMBLEMS: Record<string, { metal: Metal; art: ReactNode }> = {
  estreia: {
    metal: "bronze",
    art: (
      <g>
        {/* apito */}
        <path d="M34 60 Q34 50 44 50 H66 V60 H54 Q56 74 44 76 Q34 76 34 66Z" fill="#3ec5ff" {...S} />
        <circle cx="44" cy="64" r="4.5" fill={INK} />
        <path d="M60 50 V46 H66 V50" fill="#3ec5ff" {...s2} />
        <path d="M30 52 Q24 48 26 42" fill="none" {...s2} />
        <path d="M70 70 L76 74 M70 77 L77 80 M68 82 L72 88" {...s2} />
      </g>
    ),
  },
  "primeira-vitoria": {
    metal: "bronze",
    art: (
      <g>
        <Star x={50} y={64} r={20} fill="#ff4f8b" />
        <text x="50" y="72" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" stroke={INK} strokeWidth="2.5" paintOrder="stroke">
          1
        </text>
      </g>
    ),
  },
  embalado: {
    metal: "prata",
    art: (
      <g>
        {/* bola pegando fogo */}
        <path d="M30 74 Q26 60 36 54 Q34 62 42 60 Q38 48 50 42 Q48 52 58 54 Q66 58 64 70Z" fill="#ff7a1a" {...S} />
        <path d="M38 72 Q36 64 42 62 Q44 66 50 64 Q50 58 56 56 Q60 62 58 70Z" fill="#ffd23f" {...s2} />
        <Ball x={56} y={72} r={11} />
      </g>
    ),
  },
  maquina: {
    metal: "ouro",
    art: (
      <g>
        {/* engrenagem com estrela */}
        <path
          d="M50 40 L55 40 L56 47 L61 49 L66 44 L70 48 L65 53 L67 58 L74 59 L74 65 L67 66 L65 71 L70 76 L66 80 L61 75 L56 77 L55 84 L49 84 L48 77 L43 75 L38 80 L34 76 L39 71 L37 66 L30 65 L30 59 L37 58 L39 53 L34 48 L38 44 L43 49 L48 47Z"
          fill="#8b5cf6"
          {...S}
        />
        <circle cx="52" cy="62" r="11" fill="#fff" {...s2} />
        <Star x={52} y={62} r={8} fill="#ffd23f" />
      </g>
    ),
  },
  artilharia: {
    metal: "prata",
    art: (
      <g>
        {/* gol com a bola na rede */}
        <path d="M28 82 V50 H72 V82" fill="none" {...S} />
        <path d="M34 50 V82 M42 50 V82 M50 50 V82 M58 50 V82 M66 50 V82 M28 58 H72 M28 66 H72 M28 74 H72" stroke={INK} strokeWidth="1.2" opacity="0.45" />
        <Ball x={56} y={70} r={10} />
        <path d="M30 88 L40 84 M24 80 L34 78" {...s2} />
      </g>
    ),
  },
  "chuva-de-gols": {
    metal: "ouro",
    art: (
      <g>
        <path d="M30 44 L38 54 M46 40 L52 48 M62 42 L68 50 M28 62 L34 70" stroke="#3ec5ff" strokeWidth="3.5" strokeLinecap="round" />
        <Ball x={40} y={60} r={8} />
        <Ball x={62} y={58} r={8} />
        <Ball x={50} y={78} r={9} />
      </g>
    ),
  },
  goleada: {
    metal: "bronze",
    art: (
      <g>
        {/* placar */}
        <rect x="27" y="48" width="46" height="32" rx="5" fill="#1b1038" {...S} />
        <rect x="31" y="53" width="16" height="22" rx="3" fill="#34c759" {...s2} />
        <rect x="53" y="53" width="16" height="22" rx="3" fill="#ff4f4f" {...s2} />
        <text x="39" y="71" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">
          3
        </text>
        <text x="61" y="71" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">
          0
        </text>
        <path d="M38 48 V42 M62 48 V42" {...s2} />
      </g>
    ),
  },
  muralha: {
    metal: "prata",
    art: (
      <g>
        {/* muro de tijolos com escudo */}
        <path d="M28 56 H72 V84 H28Z" fill="#e2583e" {...S} />
        <path d="M28 63 H72 M28 70 H72 M28 77 H72 M40 56 V63 M56 56 V63 M34 63 V70 M50 63 V70 M66 63 V70 M40 70 V77 M56 70 V77 M34 77 V84 M50 77 V84 M66 77 V84" stroke={INK} strokeWidth="2" />
        <path d="M50 38 L62 42 V50 Q62 58 50 62 Q38 58 38 50 V42Z" fill="#3ec5ff" {...S} />
        <path d="M45 50 L49 54 L56 46" fill="none" {...s2} />
      </g>
    ),
  },
  classico: {
    metal: "prata",
    art: (
      <g>
        {/* dois escudos frente a frente com raio */}
        <path d="M27 48 L39 52 V62 Q39 72 27 76 Q15 72 15 62 V52Z" transform="translate(6 0)" fill="#ff4f4f" {...S} />
        <path d="M73 48 L85 52 V62 Q85 72 73 76 Q61 72 61 62 V52Z" transform="translate(-6 0)" fill="#3ec5ff" {...S} />
        <path d="M52 44 L45 62 H52 L47 82 L58 58 H51 L56 44Z" fill="#ffd23f" {...s2} />
      </g>
    ),
  },
  acesso: {
    metal: "prata",
    art: (
      <g>
        {/* escada com seta subindo */}
        <path d="M28 84 V74 H40 V64 H52 V54 H64 V84Z" fill="#8b5cf6" {...S} />
        <path d="M30 66 L58 40" stroke="#34c759" strokeWidth="9" strokeLinecap="round" />
        <path d="M30 66 L58 40" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" opacity="0" />
        <path d="M48 38 H62 V52" fill="none" stroke="#34c759" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M31 65 L57 41 M49 39 H61 V51" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </g>
    ),
  },
  campeao: {
    metal: "ouro",
    art: (
      <g>
        <Cup fill="#ffd23f" k={1.35} y={62} />
        <Star x={30} y={46} r={5} fill="#fff" />
        <Star x={72} y={50} r={4} fill="#fff" />
      </g>
    ),
  },
  elite: {
    metal: "ouro",
    art: (
      <g>
        {/* escudo da Série A */}
        <path d="M50 40 L70 46 V62 Q70 78 50 86 Q30 78 30 62 V46Z" fill="#1b1038" {...S} />
        <path d="M50 46 L64 50 V62 Q64 74 50 80 Q36 74 36 62 V50Z" fill="#8b5cf6" {...s2} />
        <text x="50" y="72" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ffd23f" stroke={INK} strokeWidth="2.5" paintOrder="stroke">
          A
        </text>
        <Star x={50} y={40} r={6} fill="#ffd23f" />
      </g>
    ),
  },
  lenda: {
    metal: "ouro",
    art: (
      <g>
        {/* coroa com estrela e louros */}
        <path d="M24 78 Q18 64 26 50 M26 58 L20 56 M25 66 L19 66 M26 73 L20 75" fill="none" stroke="#34c759" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M76 78 Q82 64 74 50 M74 58 L80 56 M75 66 L81 66 M74 73 L80 75" fill="none" stroke="#34c759" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 80 L30 56 L40 66 L50 50 L60 66 L70 56 L68 80Z" fill="#ffd23f" {...S} />
        <path d="M32 80 H68" {...S} />
        <circle cx="40" cy="74" r="2.6" fill="#ff4f8b" />
        <circle cx="50" cy="74" r="2.6" fill="#3ec5ff" />
        <circle cx="60" cy="74" r="2.6" fill="#34c759" />
        <Star x={50} y={42} r={7} fill="#fff" />
      </g>
    ),
  },
  "rei-da-copa": {
    metal: "ouro",
    art: (
      <g>
        <Cup fill="#e8edf7" k={1.2} y={68} />
        <path d="M38 50 L37 40 L43 45 L50 37 L57 45 L63 40 L62 50Z" fill="#ffd23f" {...s2} />
      </g>
    ),
  },
  "primeiro-arremate": {
    metal: "bronze",
    art: (
      <g>
        {/* martelo do leiloeiro */}
        <rect x="26" y="78" width="32" height="8" rx="2" fill="#5a2d0c" {...S} />
        <path d="M44 66 L70 44" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M44 66 L70 44" stroke="#8b4a1c" strokeWidth="4" strokeLinecap="round" />
        <g transform="rotate(-40 42 53)">
          <rect x="28" y="45" width="28" height="16" rx="4" fill="#6b3410" {...S} />
          <path d="M33 45 V61 M51 45 V61" stroke="#ffd23f" strokeWidth="3" />
        </g>
        <path d="M60 80 L66 76 M62 86 L70 86" {...s2} />
      </g>
    ),
  },
  colecionador: {
    metal: "prata",
    art: (
      <g>
        {/* leque de cartas */}
        <rect x="30" y="46" width="22" height="32" rx="3" transform="rotate(-18 41 62)" fill="#3ec5ff" {...S} />
        <rect x="48" y="46" width="22" height="32" rx="3" transform="rotate(18 59 62)" fill="#8b5cf6" {...S} />
        <rect x="39" y="42" width="22" height="32" rx="3" fill="#ffd23f" {...S} />
        <Star x={50} y={56} r={7} fill="#fff" />
        <path d="M43 66 H57" {...s2} />
      </g>
    ),
  },
  obras: {
    metal: "bronze",
    art: (
      <g>
        {/* capacete de obra e tijolos */}
        <path d="M30 80 H50 V72 H30Z M50 80 H70 V72 H50Z M40 72 H60 V64 H40Z" fill="#e2583e" {...s2} />
        <path d="M32 58 Q32 40 50 40 Q68 40 68 58Z" fill="#ffd23f" {...S} />
        <path d="M26 58 H74 V63 H26Z" fill="#ffbf1f" {...S} />
        <path d="M50 40 V58 M42 43 Q44 50 44 58 M58 43 Q56 50 56 58" fill="none" {...s2} />
      </g>
    ),
  },
  "estadio-dos-sonhos": {
    metal: "ouro",
    art: (
      <g>
        {/* estádio com refletores */}
        <path d="M24 84 V68 Q50 56 76 68 V84Z" fill="#8b5cf6" {...S} />
        <path d="M30 84 V74 Q50 66 70 74 V84Z" fill="#34c759" {...s2} />
        <path d="M30 66 V44 M70 66 V44" {...S} />
        <rect x="24" y="38" width="12" height="8" rx="2" fill="#fff" {...s2} />
        <rect x="64" y="38" width="12" height="8" rx="2" fill="#fff" {...s2} />
        <path d="M36 44 L44 54 M64 44 L56 54" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" />
        <Star x={50} y={50} r={6} fill="#ffd23f" />
      </g>
    ),
  },
  fiel: {
    metal: "prata",
    art: (
      <g>
        {/* baú com o 7 */}
        <path d="M28 62 H72 V84 H28Z" fill="#c8743a" {...S} />
        <path d="M28 62 Q28 46 50 46 Q72 46 72 62Z" fill="#d98a4a" {...S} />
        <path d="M28 62 H72" {...S} />
        <path d="M38 47 V84 M62 47 V84" stroke="#ffd23f" strokeWidth="3.5" />
        <path d="M38 47 V84 M62 47 V84" fill="none" stroke={INK} strokeWidth="1.2" opacity="0.4" />
        <circle cx="50" cy="70" r="9" fill="#ffd23f" {...s2} />
        <text x="50" y="75.5" textAnchor="middle" fontSize="14" fontWeight="900" fill={INK}>
          7
        </text>
      </g>
    ),
  },
  resenha: {
    metal: "bronze",
    art: (
      <g>
        {/* dois balões de conversa com bola e coração */}
        <path d="M26 46 H56 Q60 46 60 50 V64 Q60 68 56 68 H38 L30 75 V68 H30 Q26 68 26 64Z" fill="#fff" {...S} />
        <Ball x={43} y={57} r={7} />
        <path d="M74 58 H50 Q46 58 46 62 V76 Q46 80 50 80 H64 L71 86 V80 H70 Q74 80 74 76Z" fill="#3ec5ff" {...S} />
        <path d="M60 74 Q54 69 55 66 Q56 63 60 66 Q64 63 65 66 Q66 69 60 74Z" fill="#ff4f8b" {...s2} />
      </g>
    ),
  },
};

export const MEDAL_SLUGS = Object.keys(EMBLEMS);

/** Cores de medalha ainda não conquistada: lilás apagado, no tom do fundo do jogo. */
const LOCKED = { ring: "#5a5296", face: "#433b80", shade: "#3a3373", rim: "#2e2760", r1: "#5a5296", r2: "#4a4388" };

/**
 * Medalha completa (fita + metal + emblema). `locked`: em tons apagados, com o
 * emblema só em silhueta e um cadeado embaixo. A arte tem folga nas bordas
 * (nada encosta no limite do desenho, nem o contorno).
 */
export function MedalArt({ slug, group, locked = false, className = "h-full w-full" }: { slug: string; group: string; locked?: boolean; className?: string }) {
  const e = EMBLEMS[slug] ?? EMBLEMS["primeira-vitoria"];
  const m = locked ? LOCKED : METALS[e.metal];
  const [r1, r2] = locked ? [LOCKED.r1, LOCKED.r2] : (RIBBONS[group] ?? RIBBONS["Em campo"]);
  return (
    <svg viewBox="-3 -2 106 120" className={className} aria-hidden>
      {/* fita */}
      <path d="M26 2 H44 L56 36 H38Z" fill={r1} {...S} />
      <path d="M74 2 H56 L44 36 H62Z" fill={r2} {...S} />
      {!locked && <path d="M32 2 L43 34 M68 2 L57 34" stroke="#fff" strokeWidth="2.5" opacity="0.45" />}
      {/* argola */}
      <rect x="40" y="28" width="20" height="10" rx="4" fill={m.ring} {...S} />
      {/* medalha */}
      <circle cx="50" cy="68" r="40" fill={m.ring} {...S} strokeWidth={3.5} />
      <circle cx="50" cy="68" r="36" fill="none" stroke={m.rim} strokeWidth="2" strokeDasharray="3 3.3" opacity="0.6" />
      <circle cx="50" cy="68" r="31" fill={m.face} {...S} />
      <path d="M50 37 A31 31 0 0 1 81 68 A31 31 0 0 1 50 99Z" fill={m.shade} opacity="0.55" />
      <circle cx="50" cy="68" r="31" fill="none" {...S} />
      {locked ? (
        <g opacity="0.3" style={{ filter: "grayscale(1) brightness(2)" }}>
          {e.art}
        </g>
      ) : (
        e.art
      )}
      {/* brilho */}
      <path d="M24 56 A28 28 0 0 1 38 41" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity={locked ? 0.15 : 0.85} />
      {locked && (
        <g>
          <circle cx="50" cy="104" r="11" fill="#fff8eb" {...S} />
          <rect x="44" y="103" width="12" height="9" rx="2" fill={INK} />
          <path d="M46.5 103 V100 Q50 94.5 53.5 100 V103" fill="none" stroke={INK} strokeWidth="2.4" />
        </g>
      )}
    </svg>
  );
}
