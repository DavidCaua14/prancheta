"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { inviteSeen, markInviteSeen, publishInvites, type InviteSignal } from "@/lib/friends";
import { supabase } from "@/lib/supabase/client";

/** Intervalo do sinal de "estou online" com a aba visível. */
const EVERY_MS = 60_000;
/** Troca de tela não manda outro sinal se o último foi há menos que isso. */
const MIN_GAP_MS = 20_000;
/** Quanto tempo o aviso de convite fica na tela. */
const TOAST_MS = 7_000;

/**
 * Presença para o painel admin: com a aba visível e o técnico logado, avisa
 * o banco a cada minuto (e ao trocar de tela) em qual tela está. Uma escrita
 * pequena por minuto por jogador; aba escondida não manda nada.
 *
 * A resposta traz os convites de amizade pendentes: se chegou um novo, um
 * aviso pequeno aparece no canto da tela (qualquer tela) e some sozinho.
 */
export function PresencePing() {
  const path = usePathname();
  const last = useRef(0);
  const screen = useRef(path);
  const [toast, setToast] = useState<InviteSignal["last"] | null>(null);

  useEffect(() => {
    screen.current = path;
    let stop = false;
    const send = async (force = false) => {
      if (stop || document.visibilityState !== "visible") return;
      if (!force && Date.now() - last.current < MIN_GAP_MS) return;
      // só quem está logado (a sessão salva no aparelho; não consulta o servidor)
      const { data } = await supabase().auth.getSession();
      if (!data.session || stop) return;
      last.current = Date.now();
      const { data: res } = await supabase().rpc("ping", { p_screen: screen.current });
      const sig = res as InviteSignal | null;
      if (!sig || stop) return;
      publishInvites(sig);
      if (sig.last && !inviteSeen(sig.last.at)) {
        markInviteSeen(sig.last.at);
        // na tela de amigos o convite já está à vista
        if (!screen.current.startsWith("/amigos")) setToast(sig.last);
      }
    };
    void send();
    const id = window.setInterval(() => void send(true), EVERY_MS);
    const onVis = () => void send();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [path]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return (
    <div
      role="status"
      className="anim-pop fixed bottom-20 left-3 z-[60] flex max-w-[calc(100vw-24px)] items-center gap-2 rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--paper)] py-1.5 pl-2 pr-1.5 text-[var(--ink)] shadow-[0_4px_0_var(--ink)] sm:max-w-sm lg:bottom-4"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--sky)]">
        <Icon name="mail" className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-bold">
        <b className="font-extrabold">{toast.name}</b> quer ser seu amigo
      </span>
      <Link href="/amigos?aba=convites" onClick={() => setToast(null)} className="shrink-0 rounded-lg bg-[var(--grass)] px-2 py-1 text-xs font-extrabold">
        Ver
      </Link>
      <button type="button" onClick={() => setToast(null)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink)]/60 hover:bg-[var(--ink)]/10" aria-label="Fechar aviso">
        <Icon name="close" className="h-4 w-4" />
      </button>
    </div>
  );
}
