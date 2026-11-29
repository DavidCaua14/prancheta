"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { GiftReveal } from "@/components/club/GiftReveal";
import { Icon } from "@/components/ui/Icon";
import { claimAchievement, loadAchievements, type AchievementView } from "@/lib/achievements";
import { getMyClub, getSession, type Club } from "@/lib/club/api";

const fmt = (n: number) => n.toLocaleString("pt-BR");

/** Tela de conquistas: progresso de cada uma e o botão de resgatar o prêmio. */
export function AchievementsBoard() {
  const router = useRouter();
  const [club, setClub] = useState<Club | null>(null);
  const [list, setList] = useState<AchievementView[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [reveal, setReveal] = useState<{ a: AchievementView; coins: number } | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      setList(await loadAchievements());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      const s = await getSession();
      if (!s) return router.replace("/entrar");
      const c = await getMyClub(s);
      if (!c) return router.replace("/clube/novo");
      if (!c.squad) return router.replace("/peneira");
      setClub(c);
      await load();
    })();
  }, [router, load]);

  async function claim(a: AchievementView) {
    setBusy(a.id);
    try {
      const coins = await claimAchievement(a.id);
      setReveal({ a, coins });
      await load();
      // moedas novas nas outras telas
      void getSession().then((s) => s && getMyClub(s, { fresh: true }));
    } catch {
      await load();
    }
    setBusy(null);
  }

  const done = list?.filter((a) => a.claimed).length ?? 0;
  const ready = list?.filter((a) => a.done && !a.claimed).length ?? 0;
  const groups = list ? [...new Set(list.map((a) => a.group))] : [];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-3 sm:px-6">
          <Link href="/jogo" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10 text-white" aria-label="Voltar">
            <Icon name="back" className="h-5 w-5" />
          </Link>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)]">
            <Icon name="trophy" className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1 text-white">
            <p className="t-heading truncate">Conquistas</p>
            <p className="truncate text-xs font-bold text-white/60">{list ? `${done} de ${list.length} · ${ready ? `${ready} para resgatar` : "continue jogando"}` : "Carregando..."}</p>
          </div>
        </div>
        {list && (
          <div className="h-2 bg-black/30">
            <div className="h-full bg-[var(--grass)] transition-[width] duration-500" style={{ width: `${(done / list.length) * 100}%` }} />
          </div>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-3 pb-16 pt-4 sm:px-6">
        {error && <p className="rounded-xl border-[3px] border-[var(--ink)] bg-[var(--red)] px-3 py-2 text-sm font-bold text-white">Não deu para carregar as conquistas. Tente de novo.</p>}
        {!list && !error && <div className="h-64 animate-pulse rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)]" />}
        {groups.map((g) => (
          <section key={g}>
            <p className="t-heading mb-2 text-white">{g}</p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {list!
                .filter((a) => a.group === g)
                .map((a) => {
                  const ready = a.done && !a.claimed;
                  return (
                    <li
                      key={a.id}
                      className={`flex items-center gap-3 rounded-2xl border-[3px] border-[var(--ink)] p-3 shadow-[0_4px_0_var(--ink)] ${
                        a.claimed ? "bg-[var(--paper)] text-[var(--ink)]" : ready ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-[var(--night-2)] text-white"
                      }`}
                    >
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[var(--ink)] ${
                          a.claimed ? "bg-[var(--grass)]" : ready ? "bg-white" : "bg-white/10 text-white/50"
                        }`}
                      >
                        <Icon name={a.claimed ? "check" : a.icon} className="h-6 w-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-extrabold leading-tight">{a.title}</span>
                        <span className={`block text-xs leading-snug ${a.claimed || ready ? "opacity-75" : "text-white/65"}`}>{a.desc}</span>
                        {!a.claimed && (
                          <span className="mt-1.5 flex items-center gap-2">
                            <span className={`h-2 flex-1 overflow-hidden rounded-full ${ready ? "bg-[var(--ink)]/15" : "bg-black/30"}`}>
                              <span className="block h-full rounded-full bg-[var(--grass)]" style={{ width: `${(a.have / a.target) * 100}%` }} />
                            </span>
                            <span className="t-num text-[0.68rem] opacity-70">
                              {fmt(a.have)}/{fmt(a.target)}
                            </span>
                          </span>
                        )}
                      </span>
                      {a.claimed ? (
                        <span className="t-num shrink-0 text-sm opacity-60">+{fmt(a.reward)}</span>
                      ) : ready ? (
                        <button type="button" onClick={() => void claim(a)} disabled={busy !== null} className="btn btn-green btn-sm shrink-0">
                          {busy === a.id ? "..." : `+${fmt(a.reward)}`}
                        </button>
                      ) : (
                        <span className="t-num shrink-0 text-sm text-[var(--sun)]">+{fmt(a.reward)}</span>
                      )}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>

      {reveal && club && (
        <GiftReveal
          amount={reveal.coins}
          clubName={club.name}
          kicker="Conquista desbloqueada"
          title={reveal.a.title}
          note={reveal.a.desc}
          auctionLink={false}
          onClose={() => setReveal(null)}
        />
      )}
    </div>
  );
}
