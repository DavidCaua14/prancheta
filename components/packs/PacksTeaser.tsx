import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { EXCLUSIVES, ownedExclusives } from "@/lib/cards/exclusive";
import type { Club } from "@/lib/club/api";
import { PackArt } from "./PackArt";

/** Atalho na sede: pacotes guardados e a coleção de exclusivas. */
export function PacksTeaser({ club }: { club: Club }) {
  const packs = club.packs;
  const owned = ownedExclusives(club.won).size;
  return (
    <Link
      href="/pacotes"
      className={`flex items-center gap-3 rounded-2xl border-[3px] border-[var(--ink)] p-3 shadow-[0_4px_0_var(--ink)] transition-transform active:translate-y-1 active:shadow-[0_1px_0_var(--ink)] ${packs ? "bg-[linear-gradient(120deg,#ff4f8b,#8b5cf6)] text-white" : "bg-[var(--paper)] text-[var(--ink)]"}`}
    >
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <PackArt className={`h-12 w-9 ${packs ? "pack-idle" : ""}`} />
        {!!packs && <span className="t-num absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--sun)] px-1 text-[0.65rem] text-[var(--ink)]">{packs}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="t-heading block">Pacotes de Recompensa</span>
        <span className="block truncate text-xs font-bold opacity-80">
          {packs ? `${packs} para abrir · pode vir um Ídolo!` : `Ganhe jogando · coleção ${owned}/${EXCLUSIVES.length}`}
        </span>
      </span>
      <Icon name="chevron-right" className="h-5 w-5 shrink-0" />
    </Link>
  );
}
