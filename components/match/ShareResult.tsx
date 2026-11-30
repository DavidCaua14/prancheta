"use client";
/* eslint-disable @next/next/no-img-element -- prévia gerada no aparelho (blob) */

import { useEffect, useRef, useState } from "react";
import { CrestSvg } from "@/components/club/CrestSvg";
import { Icon } from "@/components/ui/Icon";
import { ART } from "@/lib/art-manifest";
import type { Crest } from "@/lib/club/identity";
import type { MatchResult } from "@/lib/sim/engine";
import { drawResultCard, loadImage, svgToImage } from "@/lib/share/resultCard";
import { getSession } from "@/lib/club/api";
import { inviteUrl } from "@/lib/referral";

type Side = { name: string; tag: string; crest: Crest; squad: { name: string }[] };

type Props = {
  title: string;
  home: Side;
  away: Side;
  result: MatchResult;
  finalStatus?: string;
  mySide: 0 | 1 | null;
  badge?: string;
};

/**
 * "Compartilhar resultado": gera no aparelho um cartão 1080×1350 com a cara do
 * jogo e abre a prévia com compartilhar (WhatsApp, Instagram…), baixar e
 * copiar o resumo. Nada vai para o servidor.
 */
export function ShareResult(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--sun)] p-3 text-left text-[var(--ink)] shadow-[0_5px_0_var(--ink)] transition-transform active:translate-y-1 active:shadow-[0_2px_0_var(--ink)]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white">
          <Icon name="share" className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-heading block">Compartilhar resultado</span>
          <span className="block text-xs font-bold opacity-70">Mande o placar no grupo e chame a galera para jogar</span>
        </span>
        <Icon name="chevron-right" className="h-5 w-5 shrink-0" />
      </button>
      {open && <ShareSheet {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShareSheet({ title, home, away, result, finalStatus, mySide, badge, onClose }: Props & { onClose: () => void }) {
  const homeRef = useRef<HTMLDivElement>(null);
  const awayRef = useRef<HTMLDivElement>(null);
  const fontRef = useRef<HTMLSpanElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);

  const site = typeof window === "undefined" ? "" : window.location.host;
  const [h, a] = result.score;
  // o link leva o convite de quem compartilha (programa de convite)
  const [link, setLink] = useState(typeof window === "undefined" ? "" : window.location.origin);
  useEffect(() => {
    void getSession().then((s) => s && setLink(inviteUrl(s.user.id)));
  }, []);
  const summary = `${home.name} ${h} × ${a} ${away.name}${finalStatus && finalStatus !== "FIM" ? ` (${finalStatus.toLowerCase()})` : ""} · ${title}. Monte seu time e jogue grátis: ${link}`;

  // gera o cartão quando os escudos estão na tela
  useEffect(() => {
    let stop = false;
    void (async () => {
      try {
        const display = fontRef.current ? getComputedStyle(fontRef.current.querySelector(".t-display")!).fontFamily : "sans-serif";
        const body = fontRef.current ? getComputedStyle(fontRef.current).fontFamily : "sans-serif";
        await Promise.all([document.fonts.load(`60px ${display}`), document.fonts.load(`800 30px ${body}`), document.fonts.load(`700 30px ${body}`)]).catch(() => {});
        const [hc, ac, logo, stadium] = await Promise.all([
          svgToImage(homeRef.current!.querySelector("svg")!),
          svgToImage(awayRef.current!.querySelector("svg")!),
          ART["logo-mark"] ? loadImage(ART["logo-mark"]).catch(() => undefined) : undefined,
          ART["hero-stadium"] ? loadImage(ART["hero-stadium"]).catch(() => undefined) : undefined,
        ]);
        const cv = await drawResultCard({
          title,
          home: { ...home, crest: hc },
          away: { ...away, crest: ac },
          result,
          finalStatus,
          mySide,
          badge,
          site,
          logo,
          stadium,
          fonts: { display, body },
        });
        const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, "image/png"));
        if (!blob || stop) return;
        const f = new File([blob], `prancheta-${home.tag}-${h}x${a}-${away.tag}.png`.toLowerCase(), { type: "image/png" });
        setFile(f);
        setUrl(URL.createObjectURL(blob));
        setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [f] }));
      } catch {
        if (!stop) setError(true);
      }
    })();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- gera uma vez por abertura
  }, []);

  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: summary });
    } catch {
      // cancelou: tudo bem
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setToast("Resumo copiado!");
    } catch {
      setToast("Não deu para copiar aqui.");
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[rgba(27,16,56,0.85)] sm:items-center sm:p-4" onClick={onClose}>
      {/* escudos (fora da tela) para virar imagem; fonte do jogo para o cartão */}
      <div aria-hidden className="pointer-events-none fixed -left-[9999px] top-0">
        <div ref={homeRef}>
          <CrestSvg crest={home.crest} tag={home.tag} className="h-60 w-50" />
        </div>
        <div ref={awayRef}>
          <CrestSvg crest={away.crest} tag={away.tag} className="h-60 w-50" />
        </div>
        <span ref={fontRef}>
          <span className="t-display">A</span>
        </span>
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compartilhar resultado"
        onClick={(e) => e.stopPropagation()}
        className="anim-pop relative flex max-h-[94dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[24px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_6px_0_var(--ink)] sm:rounded-[24px]"
      >
        <div className="flex items-center gap-3 border-b-[3px] border-[var(--ink)] p-3">
          <Icon name="share" className="h-5 w-5 shrink-0 text-[var(--sun)]" />
          <p className="t-heading min-w-0 flex-1 truncate">Compartilhar resultado</p>
          <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10" aria-label="Fechar">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="mx-auto aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--night)] shadow-[0_5px_0_var(--ink)]">
            {url ? (
              <img src={url} alt={`Cartão do resultado: ${summary}`} className="h-full w-full object-contain" />
            ) : error ? (
              <p className="flex h-full items-center justify-center p-6 text-center text-sm font-bold text-white/70">Não deu para gerar a imagem neste aparelho. Copie o resumo abaixo.</p>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-white/70">
                <span className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--ink)] border-t-[var(--sun)]" />
                <span className="text-sm font-bold">Preparando o cartão...</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-2 border-t-[3px] border-[var(--ink)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {canShare && (
            <button type="button" onClick={() => void share()} disabled={!file} className="btn btn-green w-full">
              <Icon name="share" className="h-5 w-5" /> Compartilhar
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            {url && file ? (
              <a href={url} download={file.name} className={`btn ${canShare ? "btn-paper" : "btn-green"} btn-sm`}>
                Baixar imagem
              </a>
            ) : (
              <button type="button" disabled className="btn btn-paper btn-sm opacity-60">
                Baixar imagem
              </button>
            )}
            <button type="button" onClick={() => void copy()} className="btn btn-paper btn-sm">
              <Icon name="copy" className="h-4 w-4" /> Copiar resumo
            </button>
          </div>
        </div>

        {toast && (
          <p role="status" className="anim-pop absolute inset-x-6 bottom-28 rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)] px-3 py-2 text-center text-sm font-extrabold text-[var(--ink)]">
            {toast}
          </p>
        )}
      </div>
    </div>
  );
}
