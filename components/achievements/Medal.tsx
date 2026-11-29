import { ArtImg } from "@/components/ui/ArtImg";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Cor da medalha por grupo: Em campo (verde), Temporadas (roxo), Clube (azul). */
const TONES: Record<string, { ribbon: string; ribbon2: string; face: string; ring: string }> = {
  "Em campo": { ribbon: "var(--grass)", ribbon2: "var(--grass-2)", face: "var(--sun)", ring: "var(--sun-2)" },
  Temporadas: { ribbon: "var(--purple)", ribbon2: "var(--hot)", face: "var(--sun)", ring: "var(--sun-2)" },
  Clube: { ribbon: "var(--sky)", ribbon2: "#2b8fd6", face: "var(--sun)", ring: "var(--sun-2)" },
};

/**
 * Medalha de conquista. Arte final opcional: public/art/ach-<slug>.webp
 * (prompts em docs/PROMPTS-IMAGENS.md). Até lá, a medalha desenhada aqui.
 * Bloqueada: cinza, com cadeado.
 */
export function Medal({ slug, icon, group, locked = false, className = "h-14 w-14" }: { slug: string; icon: IconName; group: string; locked?: boolean; className?: string }) {
  const t = TONES[group] ?? TONES["Em campo"];
  const drawn = (
    <span className="relative block h-full w-full">
      <svg viewBox="0 0 64 72" className="h-full w-full" aria-hidden>
        {/* fita */}
        <path d="M18 2 h12 l6 22 h-12z" fill={locked ? "#8f88b5" : t.ribbon} stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M46 2 h-12 l-6 22 h12z" fill={locked ? "#6f6899" : t.ribbon2} stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
        {/* medalha */}
        <circle cx="32" cy="44" r="25" fill={locked ? "#bdb8d8" : t.ring} stroke="var(--ink)" strokeWidth="3.5" />
        <circle cx="32" cy="44" r="18.5" fill={locked ? "#d9d5ec" : t.face} stroke="var(--ink)" strokeWidth="2.5" />
        {!locked && <path d="M17 36 a17 17 0 0 1 12 -9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />}
      </svg>
      <span className={`absolute left-1/2 top-[61%] h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 text-[var(--ink)] ${locked ? "opacity-40" : ""}`}>
        <Icon name={icon} className="h-full w-full" />
      </span>
    </span>
  );
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <ArtImg
        name={`ach-${slug}`}
        alt=""
        className={`h-full w-full object-contain ${locked ? "opacity-45 grayscale" : "drop-shadow-[0_3px_0_var(--ink)]"}`}
        fallback={drawn}
      />
    </span>
  );
}
