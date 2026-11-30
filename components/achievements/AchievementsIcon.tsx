/**
 * Ícone das Conquistas (mesmo estilo cartoon do ícone do ranking e do
 * pacote): três medalhas — ouro na frente, prata e bronze atrás — com fitas,
 * confete e brilhos. SVG puro, sem ids.
 */
const INK = "#1b1038";
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function MiniMedal({ x, y, r, ring, face, shade, rib1, rib2, rot = 0, children }: { x: number; y: number; r: number; ring: string; face: string; shade: string; rib1: string; rib2: string; rot?: number; children?: React.ReactNode }) {
  const top = y - r - r * 0.95;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={`M${x - r * 0.62} ${top} H${x - r * 0.1} L${x + r * 0.28} ${y - r * 0.55} H${x - r * 0.26}Z`} fill={rib1} {...S} />
      <path d={`M${x + r * 0.62} ${top} H${x + r * 0.1} L${x - r * 0.28} ${y - r * 0.55} H${x + r * 0.26}Z`} fill={rib2} {...S} />
      <circle cx={x} cy={y} r={r} fill={ring} {...S} />
      <circle cx={x} cy={y} r={r * 0.74} fill={face} {...S} strokeWidth={2.4} />
      <path d={`M${x} ${y - r * 0.74} A${r * 0.74} ${r * 0.74} 0 0 1 ${x} ${y + r * 0.74}Z`} fill={shade} opacity="0.6" />
      <circle cx={x} cy={y} r={r * 0.74} fill="none" {...S} strokeWidth={2.4} />
      {children}
      <path d={`M${x - r * 0.62} ${y - r * 0.2} A${r * 0.66} ${r * 0.66} 0 0 1 ${x - r * 0.2} ${y - r * 0.62}`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
    </g>
  );
}

const star = (x: number, y: number, r: number) =>
  "M" +
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" L") +
  "Z";

const sparkle = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;

export function AchievementsIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {/* confete */}
      <rect x="8" y="22" width="7" height="4" rx="1" transform="rotate(-30 11 24)" fill="#ff4f8b" />
      <rect x="84" y="30" width="7" height="4" rx="1" transform="rotate(25 87 32)" fill="#ff4f8b" />
      <rect x="80" y="10" width="6" height="4" rx="1" transform="rotate(-20 83 12)" fill="#3ec5ff" />
      <rect x="14" y="6" width="6" height="4" rx="1" transform="rotate(35 17 8)" fill="#34c759" />
      <path d={sparkle(26, 14, 6)} fill="#ffd23f" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={sparkle(90, 50, 5)} fill="#ffd23f" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={sparkle(8, 56, 4)} fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />

      {/* prata (esq.) e bronze (dir.) atrás */}
      <MiniMedal x={26} y={66} r={17} ring="#a9b3c9" face="#e8edf7" shade="#cbd3e4" rib1="#3ec5ff" rib2="#2b8fd6" rot={-14}>
        <path d={star(26, 66, 7)} fill="#fff" {...S} strokeWidth={2} />
      </MiniMedal>
      <MiniMedal x={74} y={66} r={17} ring="#c8743a" face="#f0a868" shade="#d98a4a" rib1="#34c759" rib2="#1f9a43" rot={14}>
        <path d={star(74, 66, 7)} fill="#fff" {...S} strokeWidth={2} />
      </MiniMedal>

      {/* ouro na frente */}
      <MiniMedal x={50} y={62} r={24} ring="#f0a500" face="#ffd23f" shade="#ffbf1f" rib1="#8b5cf6" rib2="#ff4f8b">
        <path d={star(50, 62, 11)} fill="#ff4f8b" {...S} strokeWidth={2.4} />
      </MiniMedal>
    </svg>
  );
}
