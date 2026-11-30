"use client";

/**
 * Motivos para voltar todo dia (supabase/migrations/0040_daily.sql):
 * baú com sequência, 3 missões diárias e "enquanto você estava fora".
 * O banco confere e paga; nada disso cria linhas novas por dia.
 */
import { supabase } from "@/lib/supabase/client";

/** Prêmio do baú pelo dia da sequência (espelho de chest_reward no SQL). */
export const CHEST_REWARDS = [50, 60, 70, 80, 100, 120, 300] as const;
export const chestReward = (day: number) => CHEST_REWARDS[(Math.max(day, 1) - 1) % 7];

export type DailyMission = { metric: string; target: number; reward: number; label: string };
export type Daily = {
  day: string;
  ends_at: string;
  missions: DailyMission[];
  progress: Record<string, number>;
  /** bits das missões já resgatadas hoje (1, 2, 4) */
  claimed: number;
  chest: { streak: number; opened_today: boolean; next: number };
};

export async function loadDaily(): Promise<Daily | null> {
  const { data, error } = await supabase().rpc("my_daily");
  if (error) throw error;
  return data as Daily | null;
}

export async function openChest(): Promise<{ streak: number; coins: number }> {
  const { data, error } = await supabase().rpc("open_daily_chest");
  if (error) throw error;
  return data as { streak: number; coins: number };
}

export async function claimDaily(index: number): Promise<number> {
  const { data, error } = await supabase().rpc("claim_daily", { p_index: index });
  if (error) throw error;
  return data as number;
}

/* --------------------------------------------- enquanto você estava fora */

export type AwayMatch = { kind: 0 | 1; result: 0 | 1 | 2; gf: number; ga: number; advanced: boolean; at: string };
export type AwaySummary = {
  matches: AwayMatch[];
  income: number;
  lots: { round: number; idx: number; mine: boolean; amount: number | null; open: boolean }[];
  leading: number[];
};

/** Foto do clube na última visita (fica no aparelho). */
export type Visit = { at: number; pos: number | null; coins: number; lots: number[] };

const VISIT = (clubId: string) => `prancheta:visita:${clubId}`;

export function readVisit(clubId: string): Visit | null {
  try {
    const raw = localStorage.getItem(VISIT(clubId));
    return raw ? (JSON.parse(raw) as Visit) : null;
  } catch {
    return null;
  }
}

export function saveVisit(clubId: string, v: Visit) {
  try {
    localStorage.setItem(VISIT(clubId), JSON.stringify(v));
  } catch {}
}

/** Lance dado no leilão: lembra o lote para contar o resultado na próxima visita. */
export function rememberLot(clubId: string, round: number, idx: number) {
  const v = readVisit(clubId);
  if (!v) return;
  const id = round * 1000 + idx;
  if (!v.lots.includes(id)) saveVisit(clubId, { ...v, lots: [...v.lots, id].slice(-24) });
}

export async function loadAway(since: number, lots: number[]): Promise<AwaySummary> {
  const { data, error } = await supabase().rpc("away_summary", { p_since: new Date(since).toISOString(), p_lots: lots });
  if (error) throw error;
  const sum = data as AwaySummary;
  // cartas dos pacotes (rodada negativa) não são do leilão
  return { ...sum, lots: (sum.lots ?? []).filter((l) => l.round >= 0) };
}
