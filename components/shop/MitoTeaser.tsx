import Link from "next/link";
import { GameCard } from "@/components/cards/GameCard";
import { Icon } from "@/components/ui/Icon";
import { exclusiveCard } from "@/lib/cards/exclusive";
import type { Kit } from "@/lib/club/identity";
import { CARD_COLLECTION, CARD_PACKS, fmtBRL } from "@/lib/cosmetics";

/** Destaque das cartas Mito à venda (Início e Elenco): leva para a aba Cartas da Loja. */
export function MitoTeaser({ kit, tag, compact = false }: { kit: Kit; tag: string; compact?: boolean }) {
  const from = Math.min(...CARD_PACKS.map((p) => p.price));
  const star = exclusiveCard(12);
  return (
    <Link
      href="/loja"
      className="relative flex items-center gap-3 overflow-hidden rounded-2xl border-[3px] border-[var(--ink)] bg-[linear-gradient(120deg,#4a0f1c,#1b0a12_60%,#3a0d16)] p-3 pr-4 text-white shadow-[0_4px_0_var(--ink)] transition-transform active:translate-y-1 active:shadow-[0_1px_0_var(--ink)]"
    >
      <div aria-hidden className="win-rays pointer-events-none absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 opacity-30 [animation:none]" />
      <div className={`relative shrink-0 -rotate-6 ${compact ? "-my-2" : "-my-3"}`}>
        <GameCard card={star} kit={kit} tag={tag} size="xs" className={compact ? "!text-[6px]" : "!text-[7.5px]"} />
      </div>
      <span className="relative min-w-0 flex-1">
        <span className="block text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-[var(--sun)]">{CARD_COLLECTION.name}</span>
        <span className="t-heading block leading-tight">
          Cartas <span className="text-[#ff9d2e]">Mito</span> à venda
        </span>
        <span className="block text-xs font-bold text-white/75">Força de Fenômeno, já no nível máximo · a partir de {fmtBRL(from)}</span>
      </span>
      <Icon name="chevron-right" className="relative h-5 w-5 shrink-0" />
    </Link>
  );
}
