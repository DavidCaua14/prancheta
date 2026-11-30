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
      <ul className="grid grid-cols-3 gap-2.5 min-[400px]:grid-cols-4 sm:grid-cols-6">
        {EXCLUSIVES.map((d) => {
          const has = owned.has(d.id);
          const fen = d.tier === "fenomeno";
          // moldura da carta: Ídolo esmeralda e ouro; Fenômeno arco-íris. Bloqueada: só o contorno, tracejado
          const frame = has
            ? fen
              ? "bg-[conic-gradient(from_200deg,#ff4f8b,#ffd23f,#34c759,#3ec5ff,#8b5cf6,#ff4f8b)]"
              : "bg-[linear-gradient(150deg,#ffd23f,#c99a1e_40%,#0f7a3d)]"
            : "bg-black/25";
          return (
            <li key={d.id} className="flex flex-col items-center text-center" title={has ? `${d.name}: ${d.style}` : `${fen ? "Fenômeno" : "Ídolo"} ainda não conquistado`}>
              <div
                className={`relative w-full max-w-[5.5rem] rounded-xl p-[3px] ${frame} ${has ? "border-[3px] border-[var(--ink)] shadow-[0_3px_0_var(--ink)]" : `border-2 border-dashed ${fen ? "border-[#b9a4ff]/50" : "border-[#86efac]/45"}`}`}
                style={{ aspectRatio: "5 / 7" }}
              >
                <div className={`relative flex h-full w-full items-end justify-center overflow-hidden rounded-lg ${has ? (fen ? "bg-[linear-gradient(170deg,#fff3fb,#e5d4ff_50%,#b9e6ff)]" : "bg-[linear-gradient(170deg,#fff7d6,#9ee6b4)]") : "bg-white/[0.04]"}`}>
                  {has ? (
                    <PlayerAvatar look={{ ...d.look, shirt: PALETTE[kit.c1].hex, shirtStripe: kit.model !== 0 ? PALETTE[kit.c2].hex : undefined }} className="h-[82%] w-[96%]" />
                  ) : (
                    <svg viewBox="0 0 100 100" className="h-[78%] w-[92%]" aria-hidden>
                      <path d="M16 100 Q18 76 50 72 Q82 76 84 100Z M27 38 Q27 14 50 14 Q73 14 73 38 L73 50 Q73 67 50 67 Q27 67 27 50Z" fill="#ffffff" opacity="0.1" />
                      <text x="50" y="52" textAnchor="middle" fontSize="30" fontWeight="900" fill="#ffffff" opacity="0.45">
                        ?
                      </text>
                    </svg>
                  )}
                  {has && <span className="t-num absolute left-1 top-0.5 text-[0.95rem] leading-none text-[var(--ink)]">{d.overall}</span>}
                </div>
                <span className={`absolute right-1 top-1 h-6 w-6 ${has ? "" : "opacity-45 grayscale-[0.4]"}`}>
                  <ExclusiveGem tier={d.tier} />
                </span>
                {!has && (
                  <span className="absolute bottom-1.5 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]">
                    <Icon name="lock" className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <span className={`mt-1.5 flex min-h-[2.1rem] items-start text-[0.68rem] font-extrabold leading-tight ${has ? "" : "text-white/45"}`}>
                {has ? d.name : fen ? "Fenômeno" : "Ídolo"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
