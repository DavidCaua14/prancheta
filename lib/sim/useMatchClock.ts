"use client";

import { useEffect, useState } from "react";
import { syncClock } from "@/lib/clock";
import { serverNow } from "@/lib/time";

/**
 * Relógio da partida ao vivo, econômico: antes do apito atualiza 1× por
 * segundo (contagem regressiva); com a bola rolando, só quando o minuto do
 * jogo muda (a cada `tickMs`); depois do fim, para. A tela redesenha ~10× por
 * minuto de jogo em vez de 4× por segundo.
 */
export function useMatchClock(kickoff: number, endsAt: number, tickMs: number) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    let timer = 0;
    let stop = false;
    const step = () => {
      if (stop) return;
      const t = serverNow();
      setNow(t);
      let wait: number;
      if (t < kickoff) wait = Math.min(1000, kickoff - t + 20);
      else if (t < endsAt) wait = tickMs - ((t - kickoff) % tickMs) + 20;
      else return;
      timer = window.setTimeout(step, wait);
    };
    step();
    // acerta com o relógio do servidor (o minuto é o mesmo em todo aparelho)
    void syncClock().then(() => {
      window.clearTimeout(timer);
      step();
    });
    // voltou para a aba: relê na hora (o navegador segura timers em segundo plano)
    const onVis = () => {
      if (document.visibilityState !== "visible") return;
      window.clearTimeout(timer);
      step();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [kickoff, endsAt, tickMs]);
  return now;
}
