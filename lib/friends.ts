"use client";

/**
 * Amigos (supabase/migrations/0043_friends.sql): convite → aceite, lista e
 * ranking só com amigos. O aviso de convite novo chega no ping de presença
 * (components/system/PresencePing.tsx), sem consulta extra.
 */
import { supabase } from "@/lib/supabase/client";

export type Relation = "none" | "friend" | "sent" | "received";
export type FriendClub = { id: string; name: string; tag: string; crest: string; division: number; relation: Relation; at?: string; last_seen?: string | null };

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export const findClubs = (q: string) => rpc<FriendClub[]>("friend_candidates", { p_q: q || null, p_limit: 24 });
export const loadFriends = () => rpc<FriendClub[]>("my_friends");
export const inviteFriend = (id: string) => rpc<Relation>("friend_request", { p_to: id });
export const answerInvite = (id: string, accept: boolean) => rpc<Relation>("friend_respond", { p_from: id, p_accept: accept });
export const removeFriend = (id: string) => rpc<void>("friend_remove", { p_other: id });

/* ----------------------------------------- convites pendentes (aviso) */

export type InviteSignal = { invites: number; last: { name: string; tag: string; at: string } | null };

const EVENT = "prancheta:convites";
const SEEN = "prancheta:convite-visto";

/** Último aviso recebido no ping (a sede e o cabeçalho escutam para mostrar o número). */
export function publishInvites(s: InviteSignal) {
  try {
    sessionStorage.setItem(EVENT, JSON.stringify(s));
  } catch {}
  window.dispatchEvent(new CustomEvent<InviteSignal>(EVENT, { detail: s }));
}

export function currentInvites(): InviteSignal | null {
  try {
    const raw = sessionStorage.getItem(EVENT);
    return raw ? (JSON.parse(raw) as InviteSignal) : null;
  } catch {
    return null;
  }
}

export function onInvites(fn: (s: InviteSignal) => void) {
  const h = (e: Event) => fn((e as CustomEvent<InviteSignal>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}

/** O aviso deste convite já apareceu? (para não repetir a cada minuto) */
export function inviteSeen(at: string) {
  try {
    return (localStorage.getItem(SEEN) ?? "") >= at;
  } catch {
    return true;
  }
}

export function markInviteSeen(at: string) {
  try {
    localStorage.setItem(SEEN, at);
  } catch {}
}
