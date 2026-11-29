"use client";

/**
 * Registro de erros dos aparelhos (supabase/migrations/0044_client_errors.sql),
 * lido no painel admin. Leve: no máximo 5 por aba aberta, sem repetir a mesma
 * mensagem, e o banco limita a 10 por técnico por hora (guarda só os 300 últimos).
 */
import { supabase } from "@/lib/supabase/client";

const sent = new Set<string>();

export async function reportError(message: string, stack = "") {
  try {
    const msg = message.trim().slice(0, 300);
    if (!msg || sent.has(msg) || sent.size >= 5) return;
    sent.add(msg);
    const { data } = await supabase().auth.getSession();
    if (!data.session) return;
    await supabase().rpc("report_error", {
      p_path: `${location.pathname}${location.search}`.slice(0, 120),
      p_message: msg,
      p_stack: stack.slice(0, 1200),
      p_ua: navigator.userAgent.slice(0, 200),
    });
  } catch {
    // registrar erro nunca pode quebrar a tela
  }
}

/** Ruído que não é erro do jogo (extensões do navegador, avisos benignos). */
export function isNoise(message: string, stack = "") {
  return /ResizeObserver loop|^Script error\.?$|chrome-extension:|moz-extension:|safari-extension:|AbortError|The user aborted|Load failed$/i.test(`${message}\n${stack}`);
}
