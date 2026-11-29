"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { loadAchievements, type AchievementView } from "@/lib/achievements";

/** Atalho na sede: quantas conquistas tem e quantas estão prontas para resgatar. */
export function AchievementsTeaser() {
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
  const done = list?.filter((a) => a.claimed).length ?? 0;
  const ready = list?.filter((a) => a.done && !a.claimed).length ?? 0;
  const next = list?.filter((a) => !a.done).sort((a, b) => b.have / b.target - a.have / a.target)[0];
  return (
    <Link
      href="/conquistas"
      className={`flex items-center gap-3 rounded-2xl border-[3px] border-[var(--ink)] p-3 text-[var(--ink)] shadow-[0_4px_0_var(--ink)] transition-transform active:translate-y-1 active:shadow-[0_1px_0_var(--ink)] ${ready ? "bg-[var(--sun)]" : "bg-[var(--paper)]"}`}
    >
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[var(--ink)] bg-white">
        <Icon name="trophy" className="h-6 w-6 text-[var(--orange)]" />
        {ready > 0 && <span className="t-num absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--red)] px-1 text-[0.65rem] text-white">{ready}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="t-heading block">Conquistas</span>
        <span className="block truncate text-xs font-bold opacity-70">
          {list === null ? "Carregando..." : ready ? `${ready} ${ready === 1 ? "prêmio" : "prêmios"} para resgatar!` : next ? `Próxima: ${next.title} (${next.have}/${next.target})` : `${done} de ${list.length}`}
        </span>
      </span>
      {list && <span className="t-num shrink-0 text-sm">{done}/{list.length}</span>}
      <Icon name="chevron-right" className="h-5 w-5 shrink-0" />
    </Link>
  );
}
