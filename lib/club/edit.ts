"use client";

/** Editar nome, sigla, escudo e uniforme pagando moedas (edit_club em 0046_club_edit.sql). */
import { supabase } from "@/lib/supabase/client";

export type EditClubResult = { ok: true; cost: number; coins: number } | { ok: false; reason: "coins" | "name_taken" | "invalid" | "network" };

export async function editClub(changes: { name?: string; tag?: string; crest?: string; kit?: string }): Promise<EditClubResult> {
  const { data, error } = await supabase().rpc("edit_club", {
    p_name: changes.name ?? null,
    p_tag: changes.tag ?? null,
    p_crest: changes.crest ?? null,
    p_kit: changes.kit ?? null,
  });
  if (!error) {
    const d = data as { cost: number; coins: number };
    return { ok: true, cost: d.cost, coins: d.coins };
  }
  if (error.code === "P0008") return { ok: false, reason: "coins" };
  if (error.code === "23505") return { ok: false, reason: "name_taken" };
  if (error.code === "23514" || error.code === "22023") return { ok: false, reason: "invalid" };
  return { ok: false, reason: "network" };
}
