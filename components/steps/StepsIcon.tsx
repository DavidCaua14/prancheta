/**
 * Ícone dos Primeiros passos, no estilo cartoon do jogo (como o das
 * Conquistas e o do Pacote): prancheta com checklist, um lápis e brilhos.
 */
const INK = "#1b1038";
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const sparkle = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;

export function StepsIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <rect x="8" y="10" width="7" height="4" rx="1" transform="rotate(-25 11 12)" fill="#ff4f8b" />
      <rect x="86" y="62" width="7" height="4" rx="1" transform="rotate(30 89 64)" fill="#3ec5ff" />
      <path d={sparkle(84, 16, 6)} fill="#ffd23f" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={sparkle(12, 70, 4)} fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      {/* prancheta */}
      <rect x="20" y="14" width="56" height="78" rx="8" fill="#c8743a" {...S} />
      <rect x="26" y="22" width="44" height="64" rx="4" fill="#fff8eb" {...S} strokeWidth={2.4} />
      <path d="M38 10 H58 Q62 10 62 14 V22 H34 V14 Q34 10 38 10Z" fill="#a9b3c9" {...S} />
      <circle cx="48" cy="15" r="2.4" fill={INK} />
      {/* checklist */}
      {[34, 50, 66].map((y, i) => (
        <g key={y}>
          <rect x="31" y={y - 5} width="10" height="10" rx="2.5" fill={i < 2 ? "#34c759" : "#fff"} {...S} strokeWidth={2.2} />
          {i < 2 && <path d={`M33.5 ${y} L35.8 ${y + 2.4} L39 ${y - 2.6}`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
          <path d={`M45 ${y} H${i === 1 ? 58 : 64}`} stroke={i < 2 ? "#cbb79a" : INK} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      ))}
      {/* lápis */}
      <g transform="rotate(35 74 70)">
        <rect x="68" y="44" width="12" height="38" rx="2" fill="#ffd23f" {...S} strokeWidth={2.6} />
        <rect x="68" y="44" width="12" height="7" fill="#ff4f8b" {...S} strokeWidth={2.6} />
        <path d="M68 82 L74 94 L80 82Z" fill="#f0c48a" {...S} strokeWidth={2.6} />
        <path d="M72.5 90 L74 94 L75.5 90Z" fill={INK} />
      </g>
    </svg>
  );
}
