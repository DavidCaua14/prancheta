"use client";

import { useEffect, useRef, useState } from "react";
import { GameCard } from "@/components/cards/GameCard";
import { ArtImg } from "@/components/ui/ArtImg";
import { Icon } from "@/components/ui/Icon";
import { EXCLUSIVES, exclusiveCard } from "@/lib/cards/exclusive";
import type { Kit } from "@/lib/club/identity";
import { CARD_TIERS } from "@/lib/game-config";
import type { PackResult } from "@/lib/packs";
import { PackArt } from "./PackArt";

const COINS = [
  [6, 0.0, 1.1], [16, 0.35, 0.8], [27, 0.15, 1.3], [38, 0.6, 0.9], [50, 0.25, 1.2],
  [61, 0.5, 0.85], [72, 0.05, 1.1], [83, 0.4, 1.0], [93, 0.7, 1.2], [44, 0.9, 0.9],
] as const;

const SPARKS = Array.from({ length: 14 }, (_, i) => [Math.round(Math.cos((i / 14) * Math.PI * 2) * 100) / 100, Math.round(Math.sin((i / 14) * Math.PI * 2) * 100) / 100, (i % 3) * 0.06] as const);

type Stage = "shake" | "burst" | "done";

/**
 * Abertura do pacote: o pacote treme (e brilha na cor do prêmio), rasga num
 * clarão e revela as moedas ou a carta exclusiva. `result` null = ainda
 * esperando o servidor (o pacote fica tremendo).
 */
export function PackOpening({
  result,
  kit,
  tag,
  owned,
  left,
  onAgain,
  onClose,
}: {
  result: PackResult | null;
  kit: Kit;
  tag: string;
  /** exclusivas do clube (já contando a nova) */
  owned: Set<number>;
  left: number;
  onAgain: () => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<Stage>("shake");
  const [shown, setShown] = useState(0);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // trava a rolagem e fecha no Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  // tremida (mais longa para carta) → clarão → revelação
  useEffect(() => {
    if (!result) return;
    const card = result.kind === "card";
    const a = window.setTimeout(() => setStage("burst"), card ? 1700 : 900);
    const b = window.setTimeout(() => setStage("done"), card ? 2350 : 1300);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [result]);

  // contador das moedas
  useEffect(() => {
    if (stage !== "done" || result?.kind !== "coins") return;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setShown(Math.round(result.coins * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [stage, result]);

  const card = result?.kind === "card" ? exclusiveCard(result.card) : null;
  const def = result?.kind === "card" ? EXCLUSIVES[result.card] : null;
  const glow = !result ? undefined : result.kind === "coins" ? "coins" : def!.tier === "idolo" ? "idolo" : "fenomeno";
  const fen = def?.tier === "fenomeno";
  const tierCount = def ? EXCLUSIVES.filter((x) => x.tier === def.tier).length : 0;
  const tierOwned = def ? EXCLUSIVES.filter((x) => x.tier === def.tier && owned.has(x.id)).length : 0;

  return (
    <div role="dialog" aria-modal="true" aria-label="Abrindo pacote" className={`fixed inset-0 z-[80] flex items-center justify-center overflow-hidden p-4 ${card && stage === "done" ? (fen ? "bg-[rgba(12,6,32,0.95)]" : "bg-[rgba(6,30,18,0.93)]") : "bg-[rgba(27,16,56,0.9)]"}`}>
      {stage !== "shake" && (
        <div
          aria-hidden
          className={`win-rays pointer-events-none absolute left-1/2 top-[42%] h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full ${card ? (fen ? "pack-rays-fen" : "pack-rays-idolo") : ""}`}
        />
      )}

      {stage !== "done" && (
        <div className="relative flex flex-col items-center">
          <div className={stage === "shake" ? (result?.kind === "card" ? "pack-shake-hard" : "pack-shake") : "pack-tear"}>
            <PackArt glow={stage === "shake" && result ? glow : undefined} className="h-72 w-52 drop-shadow-[0_8px_0_var(--ink)] [@media(max-height:640px)]:h-56 [@media(max-height:640px)]:w-40" />
          </div>
          {stage === "burst" && (
            <>
              <span aria-hidden className={`pack-flash absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full ${fen ? "bg-white" : card ? "bg-[#d9ffe6]" : "bg-[#fff3b0]"}`} />
              {SPARKS.map(([x, y, d], i) => (
                <span
                  key={i}
                  aria-hidden
                  className="pack-spark absolute left-1/2 top-1/2 h-3 w-3 rounded-full border-2 border-[var(--ink)]"
                  style={{ "--dx": `${x * 170}px`, "--dy": `${y * 170}px`, animationDelay: `${d}s`, background: fen ? ["#ff4f8b", "#ffd23f", "#3ec5ff", "#8b5cf6"][i % 4] : card ? "#4ade80" : "#ffd23f" } as React.CSSProperties}
                />
              ))}
            </>
          )}
          <p className="t-heading mt-6 text-lg text-white/80">{!result ? "Abrindo..." : stage === "shake" && card ? "Tem algo especial aqui..." : " "}</p>
        </div>
      )}

      {stage === "done" && result?.kind === "coins" && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {COINS.map(([x, delay, size], i) => (
              <span key={i} className="win-coin absolute top-0 block" style={{ left: `${x}%`, width: `${size * 2}rem`, height: `${size * 2}rem`, animationDelay: `${delay}s` }}>
                <ArtImg name="icon-moeda" className="h-full w-full object-contain" fallback={<span className="block h-full w-full rounded-full border-[3px] border-[var(--ink)] bg-[var(--sun)]" />} />
              </span>
            ))}
          </div>
          <div className="relative flex w-full max-w-sm flex-col items-center text-center text-white">
            <p className="t-heading text-sm uppercase tracking-[0.2em] text-[var(--sun)]">Pacote de Recompensa</p>
            <div className="win-card mt-4 flex h-32 w-32 items-center justify-center rounded-full border-[4px] border-[var(--ink)] bg-[var(--sun)] shadow-[0_6px_0_var(--ink)]">
              <ArtImg name="icon-moeda" className="h-20 w-20 object-contain drop-shadow-[0_3px_0_var(--ink)]" fallback={<Icon name="star" className="h-16 w-16 text-[var(--ink)]" />} />
            </div>
            <div className="mt-5 w-full rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--paper)] p-3 text-[var(--ink)] shadow-[0_5px_0_var(--ink)]">
              <p className="flex items-center justify-center gap-1.5" aria-live="polite">
                <span className="t-num text-4xl text-[var(--grass-3)]">+{shown.toLocaleString("pt-BR")}</span>
                <span className="text-lg font-extrabold">moedas</span>
              </p>
              <p className="mt-1 text-sm font-semibold opacity-75">Não foi dessa vez. Cada pacote deixa a carta exclusiva mais perto!</p>
            </div>
            <Actions left={left} onAgain={onAgain} onClose={onClose} />
          </div>
        </>
      )}

      {stage === "done" && card && def && (
        <div className="no-scrollbar relative flex max-h-full w-full max-w-sm flex-col items-center overflow-y-auto text-center text-white">
          <p className={`t-heading text-sm uppercase tracking-[0.25em] ${fen ? "pack-rainbow-text" : "text-[#86efac]"}`}>{fen ? "Inacreditável!" : "Carta exclusiva!"}</p>
          <h2 className="t-display mt-1 text-4xl [text-shadow:0_4px_0_var(--ink)] sm:text-5xl [@media(max-height:700px)]:text-3xl">{CARD_TIERS[def.tier].label}</h2>
          <div className="win-card mt-4">
            <GameCard card={card} kit={kit} tag={tag} size="lg" className="[@media(max-height:700px)]:!text-[13px]" />
          </div>
          <p className="win-up mt-4 text-sm font-bold text-white/85" style={{ animationDelay: "0.6s" }}>
            {def.style} · já vem no nível máximo
          </p>
          <p className="win-up mt-1 text-xs font-extrabold uppercase tracking-wider text-white/60" style={{ animationDelay: "0.7s" }}>
            Coleção: {tierOwned}/{tierCount} {fen ? "Fenômenos" : "Ídolos"} · já está no seu elenco
          </p>
          <Actions left={left} onAgain={onAgain} onClose={onClose} lineup />
        </div>
      )}
    </div>
  );
}

function Actions({ left, onAgain, onClose, lineup = false }: { left: number; onAgain: () => void; onClose: () => void; lineup?: boolean }) {
  const second = left > 0 || lineup;
  return (
    <div className={`win-up mt-4 grid w-full gap-2 ${second ? "grid-cols-2" : "grid-cols-1"}`} style={{ animationDelay: "0.8s" }}>
      {left > 0 ? (
        <button type="button" onClick={onAgain} className="btn btn-green">
          Abrir outro ({left})
        </button>
      ) : (
        lineup && (
          <a href="/escalacao" className="btn btn-green">
            Escalar
          </a>
        )
      )}
      <button type="button" onClick={onClose} className="btn btn-paper">
        Fechar
      </button>
    </div>
  );
}
