import Link from "next/link";
import { ExclusiveGem } from "@/components/ui/CardFrame";
import { Icon } from "@/components/ui/Icon";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { EXCLUSIVES, ownedExclusives } from "@/lib/cards/exclusive";
import type { Club } from "@/lib/club/api";
import { PALETTE, decodeKit } from "@/lib/club/identity";

/** Coleção de Ídolos e Fenômenos no perfil (aba Meu clube). Sem leitura nova: vem das cartas do clube. */
export function ExclusivesShelf({ club }: { club: Club }) {
  const owned = ownedExclusives(club.won);
  const kit = decodeKit(club.kit);
  return (
    <section className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_5px_0_var(--ink)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="t-heading">Ídolos e Fenômenos</p>
          <p className="text-xs font-bold text-white/60">
            {owned.size} de {EXCLUSIVES.length} cartas exclusivas
          </p>
        </div>
        <Link href="/pacotes" className={`btn btn-sm shrink-0 ${club.packs ? "btn-green" : "btn-paper"}`}>
          {club.packs ? `${club.packs} ${club.packs === 1 ? "pacote" : "pacotes"}` : "Ver coleção"}
          <Icon name="chevron-right" className="h-4 w-4" />
        </Link>
      </div>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-6">
        {EXCLUSIVES.map((d) => {
          const has = owned.has(d.id);
          const fen = d.tier === "fenomeno";
          return (
            <li key={d.id} className="flex flex-col items-center text-center" title={has ? `${d.name}: ${d.style}` : "Ainda não conquistada"}>
              <span
                className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-[3px] border-[var(--ink)] sm:h-16 sm:w-16 ${
                  has ? (fen ? "bg-[conic-gradient(#ff4f8b,#ffd23f,#3ec5ff,#8b5cf6,#ff4f8b)]" : "bg-[radial-gradient(circle,#fff7d6,#22c55e)]") : "bg-white/10"
                }`}
              >
                {has ? (
                  <PlayerAvatar look={{ ...d.look, shirt: PALETTE[kit.c1].hex, shirtStripe: kit.model !== 0 ? PALETTE[kit.c2].hex : undefined }} className="mt-2 h-full w-full" />
                ) : (
                  <Icon name="lock" className="h-6 w-6 text-white/35" />
                )}
                <span className="absolute -bottom-0.5 right-0 h-5 w-5">
                  <ExclusiveGem tier={d.tier} />
                </span>
              </span>
              <span className={`mt-1 line-clamp-2 text-[0.65rem] font-extrabold leading-tight ${has ? "" : "text-white/40"}`}>{has ? d.name : fen ? "Fenômeno" : "Ídolo"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
