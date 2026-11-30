"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PackArt } from "@/components/packs/PackArt";
import { Icon } from "@/components/ui/Icon";
import { STEPS, STEPS_FINAL, STEP_COINS, allDone, claimStep, finalClaimed, hideSteps, loadSteps, stepClaimed, stepDone, stepsHidden } from "@/lib/steps";

/**
 * Primeiros passos no Início: 6 tarefas que apresentam o jogo. Cada uma dá
 * moedas; com todas, um Pacote de Recompensa. Some quando termina ou quando o
 * técnico dispensa. Lê só a coluna `steps` do clube (ao abrir e ao voltar).
 */
export function FirstSteps({ clubId, onReward }: { clubId: string; onReward: () => void }) {
  const [s, setS] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const v = await loadSteps(clubId);
    if (v !== null) setS(v);
  }, [clubId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura ao abrir
    void load();
    const onVis = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [load]);

  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => setMsg(null), 3000);
    return () => window.clearTimeout(t);
  }, [msg]);

  if (s === null || stepsHidden(s) || finalClaimed(s)) return null;

  const done = STEPS.filter((_, i) => stepDone(s, i)).length;

  async function claim(i: number) {
    setBusy(i);
    try {
      const r = await claimStep(i);
      setMsg(r.packs ? `+${r.coins} moedas e +${r.packs} Pacote de Recompensa!` : `+${r.coins} moedas!`);
      onReward();
    } catch {
      // já resgatado ou sem conexão: relê
    }
    await load();
    setBusy(null);
  }

  return (
    <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_5px_0_var(--ink)]">
      <div className="flex items-center gap-3 border-b-[3px] border-[var(--ink)] bg-[var(--sun)] px-4 py-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white">
          <Icon name="clipboard" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="t-heading leading-tight">Primeiros passos</p>
          <p className="text-xs font-bold opacity-75">
            {done}/{STEPS.length} · {STEP_COINS} moedas por tarefa, e um Pacote de Recompensa no fim
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!window.confirm("Esconder os Primeiros passos? Os prêmios não resgatados ficam para trás.")) return;
            setS((v) => (v === null ? v : v | 8192));
            void hideSteps();
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg opacity-60 hover:bg-black/10 hover:opacity-100"
          aria-label="Esconder os Primeiros passos"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
      <div className="h-2 bg-[var(--ink)]/10">
        <div className="h-full bg-[var(--grass)] transition-[width] duration-500" style={{ width: `${(done / STEPS.length) * 100}%` }} />
      </div>

      <ol className="divide-y divide-[var(--ink)]/10">
        {STEPS.map((st, i) => {
          const ok = stepDone(s, i);
          const got = stepClaimed(s, i);
          return (
            <li key={st.label} className={`flex items-center gap-3 px-4 py-2.5 ${got ? "opacity-55" : ""}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[3px] border-[var(--ink)] ${ok ? "bg-[var(--grass)]" : "bg-white"}`}
                aria-label={ok ? "Feita" : "A fazer"}
              >
                <Icon name={ok ? "check" : st.icon} className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-extrabold leading-tight ${got ? "line-through" : ""}`}>{st.label}</span>
                <span className="block truncate text-xs opacity-65">{st.hint}</span>
              </span>
              {got ? (
                <span className="t-num shrink-0 text-xs opacity-70">+{STEP_COINS}</span>
              ) : ok ? (
                <button type="button" disabled={busy !== null} onClick={() => void claim(i)} className="btn btn-green btn-sm shrink-0">
                  {busy === i ? "..." : `+${STEP_COINS}`}
                </button>
              ) : (
                <Link href={st.href} className="btn btn-paper btn-sm shrink-0">
                  {st.cta}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <div className={`flex items-center gap-3 border-t-[3px] border-[var(--ink)] px-4 py-3 ${allDone(s) ? "bg-[linear-gradient(120deg,#ff4f8b,#8b5cf6)] text-white" : "bg-[var(--cream)]"}`}>
        <PackArt className={`h-12 w-9 shrink-0 ${allDone(s) ? "pack-idle" : "opacity-60 grayscale"}`} />
        <p className="min-w-0 flex-1 text-sm font-bold leading-snug">
          {allDone(s) ? "Tudo feito! Pegue o prêmio final." : "Complete as 6 tarefas para ganhar o prêmio final."}{" "}
          <span className="opacity-80">
            +{STEPS_FINAL.coins} moedas e {STEPS_FINAL.packs} Pacote de Recompensa
          </span>
        </p>
        {allDone(s) && (
          <button type="button" disabled={busy !== null} onClick={() => void claim(6)} className="btn btn-green btn-sm shrink-0">
            {busy === 6 ? "..." : "Resgatar"}
          </button>
        )}
      </div>
      {msg && (
        <p role="status" className="anim-pop border-t-[3px] border-[var(--ink)] bg-[var(--grass)] px-4 py-2 text-center text-sm font-extrabold">
          {msg}
        </p>
      )}
    </section>
  );
}
