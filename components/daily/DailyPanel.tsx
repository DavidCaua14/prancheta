"use client";

import { useCallback, useEffect, useState } from "react";
import { GiftReveal } from "@/components/club/GiftReveal";
import { ArtImg } from "@/components/ui/ArtImg";
import { Icon } from "@/components/ui/Icon";
import { CHEST_REWARDS, chestReward, claimDaily, loadDaily, openChest, type Daily } from "@/lib/daily";

const fmt = (n: number) => n.toLocaleString("pt-BR");

function untilMidnight(endsAt: string, now: number) {
  const ms = Math.max(0, new Date(endsAt).getTime() - now);
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60_000);
  return h ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`;
}

const LEVEL = ["Fácil", "Média", "Difícil"];

/**
 * "Hoje" na sede: baú diário com sequência e as 3 missões do dia.
 * Lê uma vez ao abrir, de novo ao voltar para a aba e na virada do dia.
 */
export function DailyPanel({ clubName, onCoins }: { clubName: string; onCoins: () => void }) {
  const [d, setD] = useState<Daily | null | undefined>(undefined);
  const [busy, setBusy] = useState<string | null>(null);
  const [reveal, setReveal] = useState<{ amount: number; streak: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(() => {
    loadDaily()
      .then(setD)
      .catch(() => setD(null));
  }, []);

  useEffect(() => {
    load();
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(id);
    };
  }, [load]);

  // virou o dia com a tela aberta: missões e baú novos
  useEffect(() => {
    if (d && now >= new Date(d.ends_at).getTime()) load();
  }, [d, now, load]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (d === undefined) {
    return <section className="h-56 animate-pulse rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)]" aria-label="Carregando missões do dia" />;
  }
  if (d === null) return null;

  const streak = d.chest.streak;
  const today = d.chest.next; // dia da sequência que o baú de hoje paga (ou pagou)
  const cycleStart = Math.floor((Math.max(today, 1) - 1) / 7) * 7; // 0, 7, 14...
  const done = d.missions.filter((_, i) => d.claimed & (1 << i)).length;

  async function chest() {
    setBusy("chest");
    try {
      const r = await openChest();
      setReveal({ amount: r.coins, streak: r.streak });
      onCoins();
      load();
    } catch {
      setToast("Não deu para abrir o baú agora. Tente de novo.");
      load();
    }
    setBusy(null);
  }

  async function claim(i: number) {
    setBusy(`m${i}`);
    try {
      const got = await claimDaily(i);
      setToast(`Missão cumprida: +${fmt(got)} moedas!`);
      onCoins();
      load();
    } catch {
      setToast("O progresso ainda não chegou. Os jogos contam alguns minutos depois do apito final.");
      load();
    }
    setBusy(null);
  }

  return (
    <section className="relative overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_5px_0_var(--ink)]">
      <div className="flex items-center justify-between gap-2 border-b-[3px] border-[var(--ink)] bg-[var(--hot)] px-4 py-2.5">
        <p className="t-heading flex items-center gap-2">
          <Icon name="star" className="h-5 w-5 text-[var(--sun)]" /> Hoje
        </p>
        <p className="text-xs font-extrabold text-white/90">Renova em {untilMidnight(d.ends_at, now)}</p>
      </div>

      {/* baú com sequência */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">
              {streak > 0 ? (
                <>
                  Sequência de <span className="t-num text-[var(--sun)]">{streak}</span> {streak === 1 ? "dia" : "dias"}
                </>
              ) : (
                "Comece sua sequência"
              )}
            </p>
            <p className="text-xs text-white/65">Abra o baú todo dia: o 7º dia vale {fmt(CHEST_REWARDS[6])} moedas. Faltou um dia, volta ao começo.</p>
          </div>
          {d.chest.opened_today ? (
            <span className="flex shrink-0 items-center gap-1 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-extrabold text-white/80">
              <Icon name="check" className="h-4 w-4 text-[var(--grass)]" /> Aberto
            </span>
          ) : (
            <button type="button" onClick={() => void chest()} disabled={!!busy} className="btn btn-green btn-sm shrink-0 animate-[pulse_2s_ease-in-out_infinite]">
              {busy === "chest" ? "Abrindo..." : `Abrir baú +${fmt(chestReward(today))}`}
            </button>
          )}
        </div>
        <ol className="mt-3 grid grid-cols-7 gap-1" aria-label="Prêmios da sequência">
          {CHEST_REWARDS.map((coins, i) => {
            const day = cycleStart + i + 1;
            const got = day < today || (day === today && d.chest.opened_today);
            const isToday = day === today && !d.chest.opened_today;
            return (
              <li
                key={i}
                className={`flex flex-col items-center rounded-lg border-2 px-0.5 py-1 text-center ${
                  isToday ? "border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]" : got ? "border-transparent bg-[var(--grass-2)]/60" : "border-white/15 bg-white/5"
                } ${i === 6 ? "relative" : ""}`}
              >
                <span className="text-[0.58rem] font-extrabold uppercase opacity-75">Dia {i + 1}</span>
                {got ? (
                  <Icon name="check" className="my-0.5 h-4 w-4" />
                ) : (
                  <ArtImg name="icon-moeda" className={`my-0.5 object-contain ${i === 6 ? "h-5 w-5" : "h-4 w-4"}`} fallback={<span className="my-0.5 block h-3.5 w-3.5 rounded-full bg-[var(--sun)]" />} />
                )}
                <span className="t-num text-[0.68rem] leading-none">{coins}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* missões do dia */}
      <div className="border-t border-white/10 px-4 pb-4 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-extrabold uppercase tracking-wider text-white/60">Missões do dia</p>
          <p className="t-num text-xs text-white/60">{done}/3</p>
        </div>
        <ul className="flex flex-col gap-2">
          {d.missions.map((m, i) => {
            const have = Math.min(m.target, d.progress[m.metric] ?? 0);
            const claimed = !!(d.claimed & (1 << i));
            const ready = have >= m.target && !claimed;
            return (
              <li key={i} className={`rounded-xl border-2 p-2.5 ${ready ? "border-[var(--sun)] bg-white/10" : "border-transparent bg-white/5"}`}>
                <div className="flex items-center gap-2">
                  <span className={`shrink-0 rounded px-1.5 py-0.5 text-[0.58rem] font-extrabold uppercase ${i === 0 ? "bg-[var(--grass)] text-[var(--ink)]" : i === 1 ? "bg-[var(--sky)] text-[var(--ink)]" : "bg-[var(--purple)]"}`}>{LEVEL[i]}</span>
                  <span className={`min-w-0 flex-1 text-sm font-bold ${claimed ? "text-white/50 line-through" : ""}`}>{m.label}</span>
                  {claimed ? (
                    <Icon name="check" className="h-5 w-5 shrink-0 text-[var(--grass)]" />
                  ) : ready ? (
                    <button type="button" onClick={() => void claim(i)} disabled={!!busy} className="btn btn-green btn-sm shrink-0">
                      {busy === `m${i}` ? "..." : `+${m.reward}`}
                    </button>
                  ) : (
                    <span className="t-num shrink-0 text-sm text-[var(--sun)]">+{m.reward}</span>
                  )}
                </div>
                {!claimed && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/30">
                      <span className="block h-full rounded-full bg-[var(--grass)] transition-[width] duration-500" style={{ width: `${(have / m.target) * 100}%` }} />
                    </span>
                    <span className="t-num text-[0.68rem] text-white/60">
                      {have}/{m.target}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[0.68rem] text-white/50">Os jogos entram nas missões alguns minutos depois do apito final.</p>
      </div>

      {toast && (
        <p role="status" className="anim-pop absolute inset-x-3 bottom-3 rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)] px-3 py-2 text-center text-sm font-extrabold text-[var(--ink)] shadow-[0_4px_0_var(--ink)]">
          {toast}
        </p>
      )}

      {reveal && (
        <GiftReveal
          amount={reveal.amount}
          clubName={clubName}
          kicker={`Baú do dia · ${reveal.streak}º dia seguido`}
          title={reveal.streak % 7 === 0 ? "Baú de ouro!" : "Baú aberto!"}
          note={`Volte amanhã para o ${reveal.streak + 1}º dia: +${fmt(chestReward(reveal.streak + 1))} moedas.`}
          auctionLink={false}
          onClose={() => setReveal(null)}
        />
      )}
    </section>
  );
}
