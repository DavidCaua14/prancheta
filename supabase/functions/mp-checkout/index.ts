/**
 * Cria o pagamento de um pacote da Loja no Mercado Pago (Checkout Pro: Pix ou
 * cartão na página do Mercado Pago) e devolve o link. As Fichas só entram
 * depois, quando o Mercado Pago avisa a função mp-webhook.
 *
 * Precisa do segredo MP_ACCESS_TOKEN (Supabase → Edge Functions → Secrets).
 * Sem ele, responde 503 e a loja mostra "pagamentos em breve".
 */
import { ALL_PACKS } from "../../../lib/cosmetics";

declare const Deno: { env: { get(k: string): string | undefined }; serve: (h: (r: Request) => Promise<Response>) => void };

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const MP = Deno.env.get("MP_ACCESS_TOKEN");
const SITES = ["https://prancheta-two.vercel.app", "http://localhost:3000", "http://localhost:3100"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply(405, { error: "método" });
  if (!MP) return reply(503, { error: "indisponivel" });

  // quem está comprando: o token de login do jogador
  const auth = req.headers.get("authorization") ?? "";
  const who = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: auth } });
  if (!who.ok) return reply(401, { error: "login" });
  const user = (await who.json()) as { id: string; email?: string };

  const { pack } = (await req.json().catch(() => ({}))) as { pack?: string };
  const p = ALL_PACKS.find((x) => x.id === pack);
  if (!p) return reply(400, { error: "pacote" });

  const origin = req.headers.get("origin") ?? "";
  const site = SITES.includes(origin) ? origin : SITES[0];
  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: `Bearer ${MP}`, "Content-Type": "application/json", "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({
      items: [{ id: p.id, title: `Prancheta — ${p.name}`, description: p.cards?.length ? `${p.cards.length} carta(s) Mito, ${p.fichas} Fichas e moedas` : `${p.fichas} Fichas e itens visuais`, quantity: 1, currency_id: "BRL", unit_price: p.price }],
      payer: user.email ? { email: user.email } : undefined,
      external_reference: `${user.id}|${p.id}`,
      notification_url: `${URL_}/functions/v1/mp-webhook`,
      back_urls: { success: `${site}/loja?pagamento=ok`, pending: `${site}/loja?pagamento=pendente`, failure: `${site}/loja?pagamento=erro` },
      auto_return: "approved",
      statement_descriptor: "PRANCHETA",
    }),
  });
  if (!res.ok) return reply(502, { error: "mercadopago", detail: (await res.text()).slice(0, 300) });
  const pref = (await res.json()) as { init_point: string; sandbox_init_point?: string };
  // credenciais de teste (TEST-...) usam o ambiente de testes do Mercado Pago
  const test = MP.startsWith("TEST-");
  return reply(200, { url: test && pref.sandbox_init_point ? pref.sandbox_init_point : pref.init_point, test });
});
