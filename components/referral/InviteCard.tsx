"use client";

import { useEffect, useState } from "react";
import { CrestSvg } from "@/components/club/CrestSvg";
import { Icon } from "@/components/ui/Icon";
import { PackArt } from "@/components/packs/PackArt";
import { getSession } from "@/lib/club/api";
import { decodeCrest } from "@/lib/club/identity";
import { REFERRAL, inviteUrl, loadReferrals, type Referrals } from "@/lib/referral";

/**
 * Convidar alguém de fora para o jogo (aba Convidar dos Amigos): o link, os
 * botões de compartilhar/copiar, o prêmio e o progresso de cada convidado.
 */
export function InviteCard() {
  const [url, setUrl] = useState<string | null>(null);
  const [data, setData] = useState<Referrals | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let stop = false;
    void (async () => {
      const s = await getSession();
      if (!s || stop) return;
      setUrl(inviteUrl(s.user.id));
      const r = await loadReferrals().catch(() => null);
      if (!stop) setData(r);
    })();
    return () => {
      stop = true;
    };
  }, []);

  const text = `Monta um time comigo no Prancheta, o manager de futebol online grátis! Criando o clube por este link e jogando ${REFERRAL.games} partidas, a gente ganha ${REFERRAL.packs} Pacotes de Recompensa cada um.`;
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  async function share() {
    if (!url) return;
    try {
      await navigator.share({ title: "Prancheta", text, url });
    } catch {
      // cancelou
    }
  }
  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const done = data?.invited.filter((i) => i.paid).length ?? 0;

  return (
    <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[linear-gradient(140deg,#3b2a8f,#1b1038)] text-white shadow-[0_5px_0_var(--ink)]">
      <div className="flex items-center gap-4 p-4">
        <PackArt className="h-20 w-14 shrink-0 -rotate-6 drop-shadow-[0_4px_0_var(--ink)]" />
        <div className="min-w-0 flex-1">
          <p className="t-heading text-lg leading-tight">Traga um amigo para o jogo</p>
          <p className="mt-1 text-sm text-white/80">
            Ele cria o clube pelo seu link e joga {REFERRAL.games} partidas: <b className="text-[var(--sun)]">{REFERRAL.packs} Pacotes de Recompensa para cada um</b>. Vocês já entram como amigos.
          </p>
        </div>
      </div>
      <div className="border-t-[3px] border-[var(--ink)] bg-black/20 p-3">
        <p className="truncate rounded-xl border-[3px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]" aria-label="Seu link de convite">
          {url ?? "..."}
        </p>
        <div className={`mt-2 grid gap-2 ${canShare ? "grid-cols-2" : "grid-cols-1"}`}>
          {canShare && (
            <button type="button" disabled={!url} onClick={() => void share()} className="btn btn-green btn-sm">
              <Icon name="share" className="h-4 w-4" /> Compartilhar
            </button>
          )}
          <button type="button" disabled={!url} onClick={() => void copy()} className={`btn btn-sm ${canShare ? "btn-paper" : "btn-green"}`}>
            <Icon name={copied ? "check" : "copy"} className="h-4 w-4" /> {copied ? "Copiado!" : "Copiar link"}
          </button>
        </div>
      </div>

      {data && (data.invited.length > 0 || data.by) && (
        <ul className="divide-y divide-white/10 border-t-[3px] border-[var(--ink)]">
          {data.by && <Row r={data.by} label="Te convidou" />}
          {data.invited.map((r, i) => (
            <Row key={i} r={r} label="Convidado" />
          ))}
        </ul>
      )}
      {data && data.invited.length > 0 && (
        <p className="border-t border-white/10 px-4 py-2 text-xs font-bold text-white/60">
          {data.invited.length} {data.invited.length === 1 ? "convidado" : "convidados"} · {done} já {done === 1 ? "rendeu" : "renderam"} pacotes
        </p>
      )}
    </section>
  );
}

function Row({ r, label }: { r: Referrals["invited"][number]; label: string }) {
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <CrestSvg crest={decodeCrest(r.crest)} tag={r.tag} className="h-9 w-8 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-extrabold">{r.name}</span>
        <span className="block text-xs text-white/60">{label}</span>
      </span>
      {r.paid ? (
        <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--grass)] px-2 py-0.5 text-xs font-extrabold text-[var(--ink)]">
          <Icon name="check" className="h-3.5 w-3.5" /> +{REFERRAL.packs} pacotes
        </span>
      ) : (
        <span className="t-num shrink-0 rounded-lg bg-white/10 px-2 py-0.5 text-xs text-[var(--sun)]">
          {r.games}/{REFERRAL.games} jogos
        </span>
      )}
    </li>
  );
}
