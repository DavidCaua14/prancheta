"use client";

/** Loja de Fichas: compras com Fichas, visual equipado e pagamento pelo Mercado Pago (0049_cosmetics.sql). */
import { supabase } from "@/lib/supabase/client";
import type { PackId } from "@/lib/cosmetics";

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export const buyCosmetic = (item: number) => rpc<{ fichas: number }>("buy_cosmetic", { p_item: item });
export const equipLook = (cor: number, selo: number, moldura: number) => rpc<string>("equip_look", { p_cor: cor, p_selo: selo, p_moldura: moldura });
export const setCardStyle = (card: number, style: number) => rpc<string>("set_card_style", { p_card: card, p_style: style });

/** Abre o pagamento do pacote no Mercado Pago. "indisponivel" = pagamentos ainda não ligados. */
export async function startCheckout(pack: PackId): Promise<{ url: string } | { error: "indisponivel" | "login" | "falha" }> {
  const { data, error } = await supabase().functions.invoke("mp-checkout", { body: { pack } });
  if (!error && (data as { url?: string })?.url) return { url: (data as { url: string }).url };
  const status = (error as { context?: Response } | null)?.context?.status;
  return { error: status === 503 ? "indisponivel" : status === 401 ? "login" : "falha" };
}
