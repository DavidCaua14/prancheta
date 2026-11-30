/**
 * Pacote de Recompensa em SVG: embalagem metalizada com bordas serrilhadas,
 * bola e estrela no centro. `glow` acende a cor do que vem dentro (só na
 * abertura, para dar a dica antes de rasgar).
 */
export function PackArt({ className = "", glow }: { className?: string; glow?: "coins" | "idolo" | "fenomeno" }) {
  const teeth = (y: number, up: boolean) =>
    Array.from({ length: 12 }, (_, i) => `L${12 + i * 6.33 + 3.16} ${up ? y - 4 : y + 4} L${12 + (i + 1) * 6.33} ${y}`).join(" ");
  const aura = glow === "fenomeno" ? "url(#pk-rainbow)" : glow === "idolo" ? "#4ade80" : glow === "coins" ? "#ffd23f" : "transparent";
  return (
    <svg viewBox="0 0 100 140" className={className} aria-hidden>
      <defs>
        <linearGradient id="pk-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4f8b" />
          <stop offset="0.5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#3b2a8f" />
        </linearGradient>
        <linearGradient id="pk-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pk-rainbow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4f8b" />
          <stop offset="0.33" stopColor="#ffd23f" />
          <stop offset="0.66" stopColor="#3ec5ff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
        <radialGradient id="pk-star" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset="1" stopColor="#ffb400" />
        </radialGradient>
      </defs>
      {glow && <rect x="4" y="6" width="92" height="128" rx="14" fill={aura} opacity="0.75" style={{ filter: "blur(6px)" }} />}
      {/* corpo */}
      <path d={`M12 14 ${teeth(14, true)} L88 126 ${teeth(126, false).replace(/L(\d+\.?\d*) /g, (_m, x) => `L${100 - Number(x)} `)} Z`} fill="url(#pk-body)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* faixas metalizadas do lacre */}
      <rect x="12" y="18" width="76" height="9" fill="#ffd23f" stroke="var(--ink)" strokeWidth="2" />
      <rect x="12" y="113" width="76" height="9" fill="#ffd23f" stroke="var(--ink)" strokeWidth="2" />
      <path d="M12 22.5 H88 M12 117.5 H88" stroke="#b97f00" strokeWidth="1.2" strokeDasharray="2 3" />
      {/* raios */}
      <g opacity="0.25" stroke="#fff" strokeWidth="5">
        <path d="M50 70 L50 30 M50 70 L78 42 M50 70 L22 42 M50 70 L84 70 M50 70 L16 70 M50 70 L78 98 M50 70 L22 98 M50 70 L50 108" />
      </g>
      {/* estrela + bola */}
      <path d="M50 38 L58 58 L80 60 L63 74 L69 96 L50 84 L31 96 L37 74 L20 60 L42 58Z" fill="url(#pk-star)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="50" cy="70" r="12" fill="#fff" stroke="var(--ink)" strokeWidth="2.6" />
      <path d="M50 63 L56 67.5 L54 74 L46 74 L44 67.5Z" fill="var(--ink)" />
      <path d="M50 58 V63 M56 67.5 L61.5 65 M54 74 L57 79.5 M46 74 L43 79.5 M44 67.5 L38.5 65" stroke="var(--ink)" strokeWidth="1.6" />
      {/* nome */}
      <text x="50" y="108" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff" stroke="var(--ink)" strokeWidth="2.2" paintOrder="stroke" fontFamily="var(--font-display, sans-serif)" letterSpacing="0.6">
        RECOMPENSA
      </text>
      {/* brilho */}
      <path d="M16 30 L34 30 L22 112 L12 112Z" fill="url(#pk-shine)" opacity="0.7" />
    </svg>
  );
}
