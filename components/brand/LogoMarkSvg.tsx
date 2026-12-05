/**
 * Logo do Prancheta em vetor (a prancheta tática), no mesmo desenho do
 * logo-mark.webp, mas nítido em qualquer tamanho (foto de perfil, capas).
 */
const INK = "#1b1038";

export function LogoMarkSvg({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden>
      {/* sombra */}
      <rect x="22" y="34" width="166" height="190" rx="22" fill={INK} transform="rotate(-6 105 129)" />
      <g transform="rotate(-6 100 120)">
        {/* prancheta */}
        <rect x="14" y="26" width="166" height="190" rx="22" fill="#ff7a1a" stroke={INK} strokeWidth="7" />
        <rect x="22" y="34" width="150" height="174" rx="16" fill="#e2580f" opacity="0.35" />
        <path d="M28 44 Q30 36 40 36 L150 36" fill="none" stroke="#ffb15c" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
        {/* campo */}
        <rect x="32" y="52" width="130" height="146" rx="8" fill="#34c759" stroke={INK} strokeWidth="6" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="35" y={55 + i * 28} width="124" height="14" fill="#2fb350" />
        ))}
        <g fill="none" stroke="#fff" strokeWidth="3.2" opacity="0.95">
          <line x1="35" y1="125" x2="159" y2="125" />
          <circle cx="97" cy="125" r="17" />
          <rect x="70" y="55" width="54" height="22" />
          <rect x="70" y="173" width="54" height="22" />
        </g>
        {/* X e O da jogada */}
        <g stroke="#ff4f8b" strokeWidth="8" strokeLinecap="round">
          <path d="M50 88 L64 102 M64 88 L50 102" />
          <path d="M128 70 L142 84 M142 70 L128 84" />
          <path d="M130 140 L144 154 M144 140 L130 154" />
        </g>
        <g fill="#fff" stroke="#3ec5ff" strokeWidth="7">
          <circle cx="60" cy="150" r="9" />
          <circle cx="100" cy="176" r="9" />
          <circle cx="118" cy="104" r="9" />
        </g>
        {/* seta da jogada */}
        <path d="M66 158 Q92 150 104 124 Q112 106 128 98" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d="M66 158 Q92 150 104 124 Q112 106 128 98" fill="none" stroke="#ffd23f" strokeWidth="7" strokeLinecap="round" />
        <path d="M118 88 L140 92 L128 112Z" fill="#ffd23f" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        {/* presilha */}
        <path d="M70 34 Q70 14 97 14 Q124 14 124 34 L132 34 Q138 34 138 42 L138 52 L56 52 L56 42 Q56 34 62 34Z" fill="#c9d1e3" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <circle cx="97" cy="27" r="6" fill={INK} />
        <path d="M64 44 H130" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </g>
    </svg>
  );
}
