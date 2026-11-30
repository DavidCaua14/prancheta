"use client";

/** Primeiros passos (0048_first_steps.sql): bits em clubs.steps. */
import { supabase } from "@/lib/supabase/client";
import type { IconName } from "@/components/ui/Icon";

export type Step = { label: string; hint: string; href: string; cta: string; icon: IconName; art: string };

export const STEPS: Step[] = [
  { label: "Ajuste a escalação", hint: "Escolha a formação e quem joga", href: "/escalacao", cta: "Escalar", icon: "clipboard" , art: "icon-tatica" },
  { label: "Jogue um treino", hint: "Um jogo rápido para testar o time", href: "/partida", cta: "Treinar", icon: "whistle" , art: "icon-treino" },
  { label: "Jogue sua 1ª partida da liga", hint: "As rodadas acontecem de 2 em 2 horas", href: "/liga", cta: "Ver liga", icon: "trophy" , art: "icon-liga" },
  { label: "Dê um lance no leilão", hint: "Reforce o elenco com uma carta nova", href: "/leilao", cta: "Leilão", icon: "gavel" , art: "icon-leilao" },
  { label: "Abra um Pacote de Recompensa", hint: "Moedas ou uma carta exclusiva!", href: "/pacotes", cta: "Abrir", icon: "pack" , art: "pack" },
  { label: "Adicione um amigo", hint: "Ou traga alguém pelo seu link", href: "/amigos?aba=convidar", cta: "Amigos", icon: "users" , art: "icon-pvp" },
];

export const STEP_COINS = 50;
export const STEPS_FINAL = { coins: 200, packs: 1 } as const;

export const stepDone = (s: number, i: number) => (s & (1 << i)) !== 0;
export const stepClaimed = (s: number, i: number) => (s & (1 << (i + 6))) !== 0;
export const allDone = (s: number) => (s & 63) === 63;
export const finalClaimed = (s: number) => (s & 4096) !== 0;

export async function loadSteps(clubId: string): Promise<number | null> {
  const { data, error } = await supabase().from("clubs").select("steps").eq("id", clubId).maybeSingle();
  return error || !data ? null : (data.steps as number);
}

export async function claimStep(i: number): Promise<{ coins: number; packs: number }> {
  const { data, error } = await supabase().rpc("claim_step", { p_step: i });
  if (error) throw error;
  return data as { coins: number; packs: number };
}


/** O treino roda no aparelho: avisa o banco quando termina (uma vez basta). */
export async function markTraining() {
  try {
    if (localStorage.getItem("prancheta:treino-feito") === "1") return;
  } catch {}
  const { error } = await supabase().rpc("mark_training");
  if (!error)
    try {
      localStorage.setItem("prancheta:treino-feito", "1");
    } catch {}
}
