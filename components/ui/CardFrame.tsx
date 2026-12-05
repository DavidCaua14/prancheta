import { CARD_TIERS, TIER_ORDER, isExclusiveTier, type AuctionTier, type CardTier } from "@/lib/game-config";
import type { ReactNode } from "react";
import type { AvatarLook } from "./PlayerAvatar";
import { Icon } from "./Icon";

export type CardPlayer = {
  /** Identificador da arte: public/art/player-<id>.webp substitui o avatar SVG. */
  id: string;
  name: string;
  position: string;
  overall: number;
  level: number;
  tier: CardTier;
  look: AvatarLook;
  club: { short: string; color: string };
  /** Exatamente 6 atributos. */
  stats: { label: string; value: number }[];
  /** Potencial desta carta: nível máximo e overall nesse nível (sem = teto da raridade). */
  maxLevel?: number;
  potential?: number;
};

export const CARD_SIZES = {
  xs: "text-[9px]",
  sm: "text-[11px]",
  md: "text-[13px]",
  lg: "text-[16px]",
  fluid: "text-[clamp(10px,3.1vw,15px)]",
} as const;

/**
 * Desenho da carta de jogador, sem nenhuma leitura de arquivo — funciona em
 * componentes de servidor e de cliente. Retrato e gema chegam prontos.
 * Toda medida é em "em": o tamanho vem do font-size (prop `size`).
 */
export function CardFrame({
  player,
  portrait,
  gem,
  size = "md",
  className = "",
  skin = 0,
}: {
  player: Omit<CardPlayer, "id" | "look">;
  /** estilo de carta da Loja de Fichas (30–39); 0 = moldura normal da raridade */
  skin?: number;
  portrait: ReactNode;
  gem: ReactNode;
  size?: keyof typeof CARD_SIZES;
  className?: string;
}) {
  const tier = CARD_TIERS[player.tier];
  const exclusive = isExclusiveTier(player.tier);
  const stars = exclusive ? 4 : TIER_ORDER.indexOf(player.tier as AuctionTier) + 1;
  const maxLevel = player.maxLevel ?? tier.maxLevel;
  const potential = player.potential ?? tier.maxOverall;
  const pct = Math.round((player.level / maxLevel) * 100);

  return (
    <article
      className={`pcard pcard-${player.tier} ${skin ? `skin-${skin}` : ""} ${CARD_SIZES[size]} ${className}`}
      aria-label={`${player.name}, ${player.position}, carta ${tier.label}, overall ${player.overall}, nível ${player.level} de ${maxLevel}, potencial ${potential}`}
    >
      <div className="pcard-inner">
        <div className="pcard-pattern" />

        {/* topo: overall, posição, clube | gema */}
        <div className="relative z-[2] flex items-start justify-between px-[0.55em] pt-[0.5em]">
          <div className="flex flex-col items-center leading-none">
            <span className="t-num text-[2.3em] leading-[0.9] text-[var(--ink)]">{player.overall}</span>
            <span className="mt-[0.15em] text-[0.85em] font-extrabold tracking-wide text-[var(--accent)]">
              {player.position}
            </span>
            <span
              className="mt-[0.3em] flex h-[1.7em] w-[1.5em] items-center justify-center rounded-b-[0.7em] rounded-t-[0.25em] border-[0.12em] border-[var(--ink)] text-[0.55em] font-extrabold text-white"
              style={{ background: player.club.color }}
              title={player.club.short}
            >
              {player.club.short.slice(0, 1)}
            </span>
          </div>
          <span className="h-[2.1em] w-[2.1em] drop-shadow-[0_0.12em_0_var(--ink)] flex items-center justify-center">
            {exclusive ? <ExclusiveGem tier={player.tier} /> : gem}
          </span>
        </div>


        {/* retrato */}
        <div className="relative z-[1] -mt-[2.9em] flex justify-center">
          <span className="flex h-[7.4em] w-[7.4em] items-end justify-center">{portrait}</span>
        </div>

        {exclusive && (
          <span className="pcard-ribbon" aria-hidden>
            {tier.label}
          </span>
        )}

        {/* nome */}
        <div className="relative z-[2] -mt-[0.4em] mx-[0.3em] rounded-[0.35em] border-[0.13em] border-[var(--ink)] bg-[var(--ink)] py-[0.2em] text-center">
          <span className="t-heading block truncate px-[0.3em] text-[0.82em] text-white">{player.name}</span>
        </div>

        {/* atributos */}
        <dl className="relative z-[2] mx-[0.45em] mt-[0.4em] grid grid-cols-3 gap-[0.25em]">
          {player.stats.slice(0, 6).map((s) => (
            <div
              key={s.label}
              className="flex items-baseline justify-between rounded-[0.3em] bg-white/70 px-[0.35em] py-[0.08em] leading-tight"
            >
              <dt className="text-[0.62em] font-extrabold text-[var(--accent)]">{s.label}</dt>
              <dd className="t-num text-[0.78em]">{s.value}</dd>
            </div>
          ))}
        </dl>

        {/* nível */}
        <div className="relative z-[2] mx-[0.45em] mt-auto mb-[0.45em]">
          <div className="flex items-center justify-between text-[0.6em] font-extrabold uppercase leading-none">
            <span>
              Nv {player.level}
              <span className="opacity-60">/{maxLevel}</span>
              {exclusive && <span className="ml-[0.4em] text-[var(--accent)]">Máx</span>}
              {potential > player.overall && <span className="ml-[0.4em] text-[var(--accent)]">Pot {potential}</span>}
            </span>
            <span aria-hidden className="flex gap-[0.08em] text-[var(--ink)]">
              {[0, 1, 2, 3].map((k) => (
                <Icon key={k} name="star" className={`h-[1em] w-[1em] ${k < stars ? "" : "opacity-25"}`} strokeWidth={0} />
              ))}
            </span>
          </div>
          <div className="mt-[0.25em] h-[0.5em] overflow-hidden rounded-full border-[0.1em] border-[var(--ink)] bg-white/60">
            <div className={`h-full rounded-full ${exclusive ? "pcard-maxbar" : "bg-[var(--grass)]"}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </article>
  );
}

/** Gema das cartas exclusivas (desenhada aqui: Ídolo = esmeralda com louros; Fenômeno = estrela cósmica). */
export function ExclusiveGem({ tier, className = "h-full w-full" }: { tier: CardTier; className?: string }) {
  if (tier === "mito") {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden>
        <circle cx="20" cy="20" r="17" fill="#1b0a12" stroke="var(--ink)" strokeWidth="2.5" />
        <path d="M20 5 Q27 12 25 18 Q30 15 30 10 Q36 20 29 29 Q25 34 20 34 Q14 34 11 29 Q5 20 11 11 Q12 16 16 18 Q13 11 20 5Z" fill="#d7263d" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M20 14 Q24 18 23 22 Q26 21 26 18 Q29 24 25 28 Q23 30 20 30 Q16 30 14.5 27.5 Q12 23 15 19 Q16 22 18 22 Q16 18 20 14Z" fill="#ff9d2e" />
        <path d="M13.5 25 L13 19 L16.5 21.5 L20 16.5 L23.5 21.5 L27 19 L26.5 25Z" fill="#ffd23f" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="20" cy="22" r="1.4" fill="#d7263d" />
      </svg>
    );
  }
  if (tier === "fenomeno") {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden>
        <defs>
          <linearGradient id="gem-fen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff4f8b" />
            <stop offset="0.35" stopColor="#ffd23f" />
            <stop offset="0.65" stopColor="#3ec5ff" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="17" fill="#1b1038" stroke="var(--ink)" strokeWidth="2.5" />
        <path d="M20 4 L24.5 15.5 L36 20 L24.5 24.5 L20 36 L15.5 24.5 L4 20 L15.5 15.5Z" fill="url(#gem-fen)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="20" cy="20" r="3.4" fill="#fff" />
        <circle cx="31" cy="9" r="1.4" fill="#fff" />
        <circle cx="9" cy="31" r="1.1" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M7 30 Q3 20 8 10 M8 16 L4 14 M7 22 L3 21 M8 27 L4 28" fill="none" stroke="#c99a1e" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M33 30 Q37 20 32 10 M32 16 L36 14 M33 22 L37 21 M32 27 L36 28" fill="none" stroke="#c99a1e" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 5 L30 14 L26 32 L14 32 L10 14Z" fill="#16a34a" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 5 L23 15 L20 32 L17 15Z M10 14 L23 15 M30 14 L17 15" fill="none" stroke="#bbf7d0" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M15 12 L18 9" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
