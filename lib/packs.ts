"use client";

/** Pacotes de Recompensa: abrir no servidor (open_pack em 0045_packs.sql). Regras em lib/cards/exclusive.ts. */
import { supabase } from "@/lib/supabase/client";

export type PackResult = { kind: "coins"; coins: number; packs: number } | { kind: "card"; card: number; packs: number };

export async function openPack(): Promise<PackResult> {
  const { data, error } = await supabase().rpc("open_pack");
  if (error) throw error;
  return data as PackResult;
}
