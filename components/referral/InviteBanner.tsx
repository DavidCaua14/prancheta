"use client";

import { useEffect, useState } from "react";
import { CrestSvg } from "@/components/club/CrestSvg";
import { decodeCrest } from "@/lib/club/identity";
import { REFERRAL, captureInvite, loadInviteInfo, pendingInvite, type InviteInfo } from "@/lib/referral";

/**
 * Faixa de "convite de um amigo" (página inicial e tela de entrar): guarda o
 * código do link no aparelho e mostra quem convidou e o prêmio.
 */
export function InviteBanner({ className = "" }: { className?: string }) {
  const [info, setInfo] = useState<InviteInfo | null>(null);
  useEffect(() => {
    captureInvite();
    const code = pendingInvite();
    if (!code) return;
    let stop = false;
    void loadInviteInfo(code).then((i) => !stop && setInfo(i));
    return () => {
      stop = true;
    };
  }, []);
  if (!info) return null;
  return (
    <div className={`anim-pop flex items-center gap-3 rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--sun)] p-3 text-[var(--ink)] shadow-[0_4px_0_var(--ink)] ${className}`}>
      <CrestSvg crest={decodeCrest(info.crest)} tag={info.tag} className="h-12 w-11 shrink-0" />
      <p className="min-w-0 flex-1 text-sm font-bold leading-snug">
        <b className="font-extrabold">{info.name}</b> te convidou para o Prancheta! Crie seu clube, jogue {REFERRAL.games} partidas e vocês dois ganham{" "}
        <b className="font-extrabold">{REFERRAL.packs} Pacotes de Recompensa</b>.
      </p>
    </div>
  );
}
