"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { loadAchievements, type AchievementView } from "@/lib/achievements";
import { Medal } from "./Medal";

/**
 * Coleção de conquistas no perfil do clube (aba Meu clube): as medalhas
 * conquistadas brilham, as que faltam ficam em cinza. Lê o mesmo dado da tela
 * de conquistas (uma consulta, nada novo no banco).
 */
export function AchievementsShelf() {
  const [list, setList] = useState<AchievementView[] | null>(null);
  useEffect(() => {
    let stop = false;
    loadAchievements()
      .then((l) => !stop && setList(l))
      .catch(() => !stop && setList([]));
    return () => {
      stop = true;
    };
  }, []);
  if (list && !list.length) return null;
  const won = list?.filter((a) => a.claimed) ?? [];
  const ready = list?.filter((a) => a.done && !a.claimed).length ?? 0;
  // conquistadas primeiro, depois as que faltam (na ordem do jogo)
  const ordered = list ? [...list].sort((a, b) => Number(b.claimed) - Number(a.claimed) || a.id - b.id) : [];

  return (
    <section className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_5px_0_var(--ink)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="t-heading">Coleção de conquistas</p>
          <p className="text-xs font-bold text-white/60">{list ? `${won.length} de ${list.length} medalhas` : "Carregando..."}</p>
        </div>
        <Link href="/conquistas" className={`btn btn-sm shrink-0 ${ready ? "btn-green" : "btn-paper"}`}>
          {ready ? `${ready} para resgatar` : "Ver todas"}
          <Icon name="chevron-right" className="h-4 w-4" />
        </Link>
      </div>
      {list && (
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-black/30">
          <div className="h-full rounded-full bg-[var(--sun)]" style={{ width: `${(won.length / list.length) * 100}%` }} />
        </div>
      )}
      <ul className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-5">
        {(list ? ordered : Array.from({ length: 10 }, () => null)).map((a, i) =>
          a ? (
            <li
              key={a.id}
              className={`flex flex-col items-center rounded-2xl px-1 pb-2 pt-2 text-center ${a.claimed ? "bg-white/10 ring-2 ring-inset ring-[var(--sun)]/40" : "bg-black/20"}`}
              title={`${a.title}: ${a.desc}`}
            >
              <Medal slug={a.slug} icon={a.icon} group={a.group} locked={!a.claimed} className="h-[5.2rem] w-[4.6rem]" />
              <span className={`mt-1 flex min-h-[2.1rem] items-center text-[0.68rem] font-extrabold leading-tight ${a.claimed ? "" : "text-white/45"}`}>{a.title}</span>
            </li>
          ) : (
            <li key={i} className="h-[7.4rem] animate-pulse rounded-2xl bg-white/10" />
          ),
        )}
      </ul>
    </section>
  );
}
