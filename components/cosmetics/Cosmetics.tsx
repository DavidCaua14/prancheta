import type { ReactNode } from "react";
import { CrestSvg } from "@/components/club/CrestSvg";
import type { Crest } from "@/lib/club/identity";
import { parseLook, type Look } from "@/lib/cosmetics";

/**
 * Peças visuais da Loja de Fichas: nome colorido, selo e moldura do escudo.
 * Só aparência — usadas no ranking, na loja e no Meu clube.
 */
const INK = "#1b1038";

/** Ficha (a moeda da loja): fichinha roxa com estrela. */
export function FichaIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="21" r="16" fill={INK} />
      <circle cx="20" cy="19" r="16" fill="#8b5cf6" stroke={INK} strokeWidth="3" />
      <circle cx="20" cy="19" r="11" fill="#a78bfa" stroke={INK} strokeWidth="2" strokeDasharray="3 2.4" />
      <path d="M20 11.5 L22.3 16.6 L27.8 17.1 L23.6 20.7 L24.9 26.1 L20 23.3 L15.1 26.1 L16.4 20.7 L12.2 17.1 L17.7 16.6Z" fill="#ffd23f" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 14 A11 11 0 0 1 15 9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Selo ao lado do nome. */
export function Selo({ id, className = "h-[1.05em] w-[1.05em]" }: { id: number; className?: string }) {
  const s = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round" as const };
  const art: Record<number, ReactNode> = {
    10: <path d="M4 18 L3 7 L8.5 11 L12 4 L15.5 11 L21 7 L20 18Z" fill="#ffd23f" {...s} />,
    11: <path d="M12 2.5 L14.8 8.6 L21.4 9.2 L16.4 13.6 L17.9 20.1 L12 16.7 L6.1 20.1 L7.6 13.6 L2.6 9.2 L9.2 8.6Z" fill="#ffd23f" {...s} />,
    12: <path d="M13.5 2 L5 13.5 H11 L9.5 22 L19 9.5 H12.8Z" fill="#3ec5ff" {...s} />,
    13: (
      <>
        <path d="M5 16 Q3 9 9 5 Q9 9 12 9 Q11 4 16 2 Q15 7 19 9 Q22 13 19 18Z" fill="#ff7a1a" {...s} />
        <circle cx="13" cy="15" r="5" fill="#fff" {...s} />
        <path d="M13 12.6 L15 14.1 L14.2 16.4 H11.8 L11 14.1Z" fill={INK} />
      </>
    ),
    14: (
      <>
        <path d="M5 9 L8.5 4 H15.5 L19 9 L12 20Z" fill="#7dd3fc" {...s} />
        <path d="M5 9 H19 M8.5 4 L10.5 9 L12 20 M15.5 4 L13.5 9 L12 20" fill="none" stroke={INK} strokeWidth="1.3" />
      </>
    ),
  };
  if (!art[id]) return null;
  return (
    <svg viewBox="0 0 24 24" className={`inline-block shrink-0 ${className}`} aria-hidden>
      {art[id]}
    </svg>
  );
}

/** Nome do clube com a cor e o selo equipados. */
export function StyledName({ name, look, className = "" }: { name: string; look?: string | Look | null; className?: string }) {
  const l = typeof look === "object" && look ? look : parseLook(look as string | null | undefined);
  return (
    <span className={`inline-flex min-w-0 max-w-full items-center gap-1 ${className}`}>
      <span className={`truncate ${l.cor ? `name-cor-${l.cor}` : ""}`}>{name}</span>
      {l.selo > 0 && <Selo id={l.selo} />}
    </span>
  );
}

/** Escudo com a moldura equipada (a moldura fica por fora, sem cortar o escudo). */
export function FramedCrest({ crest, tag, moldura, className }: { crest: Crest; tag: string; moldura: number; className: string }) {
  if (!moldura) return <CrestSvg crest={crest} tag={tag} className={className} />;
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
      <span aria-hidden className={`crest-frame crest-frame-${moldura}`} />
      <CrestSvg crest={crest} tag={tag} className="relative h-[78%] w-[78%]" />
    </span>
  );
}
