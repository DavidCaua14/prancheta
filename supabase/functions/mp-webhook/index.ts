/**
 * Aviso do Mercado Pago sobre um pagamento. Não confia no corpo do aviso:
 * busca o pagamento na API do Mercado Pago com o nosso token e só credita se
 * estiver aprovado, em reais e com o valor do pacote (credit_pack é
 * idempotente: o mesmo pagamento credita uma vez). Responde 200 sempre que
 * entendeu o aviso, para o Mercado Pago não ficar reenviando.
 */
import { SHOP_PACKS } from "../../../lib/cosmetics";

declare const Deno: { env: { get(k: string): string | undefined }; serve: (h: (r: Request) => Promise<Response>) => void };

const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const MP = Deno.env.get("MP_ACCESS_TOKEN");

const ok = (body: unknown = { ok: true }) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

async function rpc(fn: string, args: Record<string, unknown>) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`${fn}: ${res.status} ${await res.text()}`);
  return res.json();
}

Deno.serve(async (req) => {
  if (!MP) return new Response("indisponivel", { status: 503 });
  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as { type?: string; topic?: string; data?: { id?: string | number } };
  const type = body.type ?? body.topic ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !/^\d+$/.test(id)) return ok({ ignorado: true });

  const res = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, { headers: { Authorization: `Bearer ${MP}` } });
  if (!res.ok) return new Response("erro ao consultar", { status: 502 }); // o Mercado Pago tenta de novo
  const pay = (await res.json()) as { status: string; currency_id: string; transaction_amount: number; external_reference?: string };

  const [club, pack] = (pay.external_reference ?? "").split("|");
  const p = SHOP_PACKS.find((x) => x.id === pack);
  if (!club || !p) return ok({ ignorado: "referência" });

  if (pay.status === "approved" && pay.currency_id === "BRL" && pay.transaction_amount >= p.price) {
    const credited = await rpc("credit_pack", { p_payment: id, p_club: club, p_pack: p.id, p_amount: pay.transaction_amount, p_status: pay.status });
    return ok({ creditado: credited });
  }
  if (pay.status === "refunded" || pay.status === "charged_back") await rpc("mark_payment", { p_payment: id, p_status: pay.status });
  return ok({ status: pay.status });
});
