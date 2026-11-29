"use client";

import { useEffect } from "react";
import { isNoise, reportError } from "@/lib/errors";

/**
 * Vigia de erros em qualquer tela: erros de código, promessas rejeitadas e
 * arquivos do site que não carregaram (causa comum de tela em branco).
 * Envia para o painel admin (lib/errors.ts).
 */
export function ErrorReporter() {
  useEffect(() => {
    const onError = (e: ErrorEvent | Event) => {
      // arquivo do site (script/estilo) que não carregou
      const t = e.target as HTMLElement | null;
      if (t && t !== (window as unknown as HTMLElement) && (t.tagName === "SCRIPT" || t.tagName === "LINK")) {
        const src = (t as HTMLScriptElement).src || (t as HTMLLinkElement).href || "";
        if (src.includes("/_next/")) void reportError(`Falha ao carregar arquivo do site: ${src.replace(location.origin, "")}`);
        return;
      }
      const ev = e as ErrorEvent;
      const msg = ev.message || String(ev.error ?? "");
      const stack = ev.error instanceof Error ? (ev.error.stack ?? "") : `${ev.filename ?? ""}:${ev.lineno ?? ""}`;
      if (!isNoise(msg, stack)) void reportError(msg, stack);
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const r = e.reason;
      const msg = r instanceof Error ? `${r.name}: ${r.message}` : typeof r === "string" ? r : "";
      // erros de rede/Supabase já são tratados nas telas; só registra erro de código
      if (!(r instanceof Error) || isNoise(msg, r.stack)) return;
      void reportError(msg, r.stack ?? "");
    };
    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
