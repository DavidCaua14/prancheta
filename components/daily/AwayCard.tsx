"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { loadAway, readVisit, saveVisit, type AwaySummary } from "@/lib/daily";

const fmt = (n: number) => n.toLocaleString("pt-BR");

/** Fora há quanto tempo, no mínimo, para mostrar o resumo. */
const MIN_AWAY_MS = 60 * 60_000;

function ago(ms: number) {
  const h = Math.floor(ms / 3600_000);
  if (h < 1) return "há pouco";
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  return `há ${d} ${d === 1 ? "dia" : "dias"}`;
}

type Line = { icon: Parameters<typeof Icon>[0]["name"]; tone: string; text: React.ReactNode };

/**
 * "Enquanto você estava fora": jogos, posição na liga, leilão, renda e
 * moedas desde a última visita. A foto da visita fica no aparelho; o banco
 * só responde uma consulta ao abrir.
 */
export function AwayCard({ clubId, pos, coins }: { clubId: string; pos: number | null; coins: number }) {
  const [card, setCard] = useState<{ away: number; s: AwaySummary; from: { pos: number | null; coins: number } } | null>(null);
  const [hide, setHide] = useState(false);
  const started = useRef(false);
  const latest = useRef({ pos, coins });

  useEffect(() => {
    latest.current = { pos, coins };
  }, [pos, coins]);

  // ao abrir: compara com a última visita e já grava a de agora
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const prev = readVisit(clubId);
    const now = Date.now();
    void (async () => {
      let leading: number[] = prev?.lots ?? [];
      if (prev && now - prev.at >= MIN_AWAY_MS) {
        try {
          const s = await loadAway(prev.at, prev.lots);
          leading = s.leading;
          setCard({ away: now - prev.at, s, from: { pos: prev.pos, coins: prev.coins } });
        } catch {}
      }
      saveVisit(clubId, { at: now, pos: latest.current.pos, coins: latest.current.coins, lots: leading });
    })();
  }, [clubId]);

  // enquanto joga: mantém a foto atualizada (posição e moedas mudam)
  useEffect(() => {
    const keep = () => {
      const v = readVisit(clubId);
      if (v) saveVisit(clubId, { ...v, at: Date.now(), pos: latest.current.pos, coins: latest.current.coins });
    };
    const id = window.setInterval(keep, 60_000);
    const onHide = () => document.visibilityState === "hidden" && keep();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [clubId]);

  if (!card || hide) return null;
  const { s, from, away } = card;
  const lines: Line[] = [];

  if (s.matches.length) {
    const w = s.matches.filter((m) => (m.kind === 0 ? m.result === 2 : m.advanced)).length;
    const dr = s.matches.filter((m) => m.kind === 0 && m.result === 1).length;
    const l = s.matches.length - w - dr;
    const gf = s.matches.reduce((t, m) => t + m.gf, 0);
    lines.push({
      icon: "whistle",
      tone: w > l ? "text-[var(--grass)]" : l > w ? "text-[var(--red)]" : "text-[var(--sun)]",
      text: (
        <>
          {s.matches.length} {s.matches.length === 1 ? "jogo" : "jogos"}:{" "}
          <span className="inline-flex gap-1 align-middle">
            {s.matches.slice(-8).map((m, i) => {
              const r = m.kind === 0 ? (m.result === 2 ? "V" : m.result === 1 ? "E" : "D") : m.advanced ? "V" : "D";
              return (
                <span key={i} className={`t-num inline-flex h-5 w-5 items-center justify-center rounded text-[0.65rem] text-[var(--ink)] ${r === "V" ? "bg-[var(--grass)]" : r === "E" ? "bg-[var(--sun)]" : "bg-[var(--red)] text-white"}`}>
                  {r}
                </span>
              );
            })}
          </span>{" "}
          · {gf} {gf === 1 ? "gol" : "gols"}
        </>
      ),
    });
  }
  if (from.pos && pos && from.pos !== pos) {
    const up = pos < from.pos;
    lines.push({ icon: "trophy", tone: up ? "text-[var(--grass)]" : "text-[var(--red)]", text: <>Na liga, você {up ? "subiu" : "caiu"} de {from.pos}º para <b>{pos}º</b></> });
  }
  const won = s.lots.filter((l) => !l.open && l.mine);
  const lost = s.lots.filter((l) => !l.mine);
  if (won.length) lines.push({ icon: "gavel", tone: "text-[var(--grass)]", text: <>Você arrematou {won.length === 1 ? "1 carta" : `${won.length} cartas`} no leilão</> });
  if (lost.length) lines.push({ icon: "gavel", tone: "text-[var(--red)]", text: <>Cobriram seu lance em {lost.length === 1 ? "1 lote" : `${lost.length} lotes`}</> });
  if (s.income > 0) lines.push({ icon: "home", tone: "text-[var(--sun)]", text: <>Renda dos jogos em casa: <b>+{fmt(s.income)}</b> moedas</> });
  const dc = coins - from.coins;
  if (dc !== 0 && Math.abs(dc) !== s.income) lines.push({ icon: "star", tone: dc > 0 ? "text-[var(--grass)]" : "text-white/70", text: <>Moedas: {fmt(from.coins)} → <b>{fmt(coins)}</b></> });

  if (!lines.length) return null;

  return (
    <section className="anim-pop overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_5px_0_var(--ink)]" aria-label="Enquanto você estava fora">
      <div className="flex items-center gap-2 border-b-[3px] border-[var(--ink)] bg-[var(--sun)] px-4 py-2">
        <Icon name="clock" className="h-5 w-5 shrink-0" />
        <p className="t-heading min-w-0 flex-1 truncate">Enquanto você estava fora</p>
        <span className="shrink-0 text-xs font-extrabold opacity-70">{ago(away)}</span>
        <button type="button" onClick={() => setHide(true)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[var(--ink)] bg-white/70" aria-label="Fechar resumo">
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
      <ul className="flex flex-col gap-1.5 p-3">
        {lines.map((l, i) => (
          <li key={i} className="win-up flex items-center gap-2.5 rounded-xl bg-[var(--cream)] px-3 py-2 text-sm font-semibold" style={{ animationDelay: `${0.12 * i}s` }}>
            <Icon name={l.icon} className={`h-5 w-5 shrink-0 ${l.tone}`} />
            <span className="min-w-0">{l.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
