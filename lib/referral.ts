"use client";

/**
 * Programa de convite (0047_referrals.sql). O link é o endereço do jogo com
 * ?convite=<código> (10 primeiros caracteres do id do clube). O aparelho de
 * quem abre o link guarda o código; ao criar o clube, accept_invite liga os
 * dois e já os faz amigos. No 3º jogo valendo pontos do convidado, os dois
 * ganham 2 Pacotes de Recompensa.
 */
import { supabase } from "@/lib/supabase/client";
import type { FriendClub } from "@/lib/friends";

export const REFERRAL = { packs: 2, games: 3 } as const;

const KEY = "prancheta:convite";
/** O convite guardado vale por 7 dias. */
const TTL = 7 * 24 * 3600_000;

export const inviteCode = (clubId: string) => clubId.replace(/-/g, "").slice(0, 10);
export const inviteUrl = (clubId: string) => `${typeof window === "undefined" ? "https://prancheta-two.vercel.app" : window.location.origin}/?convite=${inviteCode(clubId)}`;

/** Lê ?convite= da URL e guarda no aparelho. */
export function captureInvite() {
  try {
    const code = new URLSearchParams(window.location.search).get("convite")?.toLowerCase();
    if (code && /^[0-9a-f]{10}$/.test(code)) localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {}
}

export function pendingInvite(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { code: string; at: number } | null;
    if (!v || Date.now() - v.at > TTL) return null;
    return v.code;
  } catch {
    return null;
  }
}

function clearInvite() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/** Depois de criar o clube: liga ao convite guardado (se houver). */
export async function acceptPendingInvite(): Promise<string | null> {
  const code = pendingInvite();
  if (!code) return null;
  const { data, error } = await supabase().rpc("accept_invite", { p_code: code });
  if (error) return null;
  clearInvite();
  const r = data as { ok: boolean; name?: string };
  return r.ok ? (r.name ?? null) : null;
}

export type InviteInfo = { name: string; tag: string; crest: string };
export async function loadInviteInfo(code: string): Promise<InviteInfo | null> {
  const { data, error } = await supabase().rpc("invite_info", { p_code: code });
  return error ? null : ((data as InviteInfo | null) ?? null);
}

export type Referred = Pick<FriendClub, "name" | "tag" | "crest"> & { games: number; paid: boolean };
export type Referrals = { invited: Referred[]; by: Referred | null };
export async function loadReferrals(): Promise<Referrals> {
  const { data, error } = await supabase().rpc("my_referrals");
  if (error) throw error;
  return data as Referrals;
}
