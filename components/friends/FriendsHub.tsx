"use client";

import Link from "next/link";
import { InviteCard } from "@/components/referral/InviteCard";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CrestSvg } from "@/components/club/CrestSvg";
import { Icon } from "@/components/ui/Icon";
import { getMyClub, getSession } from "@/lib/club/api";
import { decodeCrest } from "@/lib/club/identity";
import { answerInvite, findClubs, inviteFriend, loadFriends, publishInvites, removeFriend, type FriendClub, type Relation } from "@/lib/friends";
import { divisionInfo } from "@/lib/league/divisions";

type Tab = "amigos" | "convites" | "convidar";

const online = (s?: string | null) => !!s && Date.now() - new Date(s).getTime() < 120_000;

function ClubLine({ c, children }: { c: FriendClub; children?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5 last:border-0">
      <span className="relative shrink-0">
        <CrestSvg crest={decodeCrest(c.crest)} tag={c.tag} className="h-11 w-10" />
        {online(c.last_seen) && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--night-2)] bg-[var(--grass)]" title="Online agora" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-extrabold">{c.name}</span>
        <span className="block truncate text-xs font-bold text-white/60">
          {c.tag} · {divisionInfo(c.division).short}
          {online(c.last_seen) ? " · online" : ""}
        </span>
      </span>
      {children}
    </li>
  );
}

/** Amigos: lista, convites recebidos/enviados e busca para convidar. */
export function FriendsHub() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab | null>(null);
  const [list, setList] = useState<FriendClub[] | null>(null);
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<FriendClub[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<FriendClub | null>(null);

  const load = useCallback(async () => {
    try {
      const l = await loadFriends();
      setList(l);
      const received = l.filter((f) => f.relation === "received");
      publishInvites({ invites: received.length, last: null });
      return l;
    } catch {
      setList([]);
      return [];
    }
  }, []);

  useEffect(() => {
    void (async () => {
      const s = await getSession();
      if (!s) return router.replace("/entrar");
      const c = await getMyClub(s);
      if (!c) return router.replace("/clube/novo");
      if (!c.squad) return router.replace("/peneira");
      const l = await load();
      const asked = new URLSearchParams(window.location.search).get("aba") as Tab | null;
      setTab(asked ?? (l.some((f) => f.relation === "received") ? "convites" : l.some((f) => f.relation === "friend") ? "amigos" : "convidar"));
    })();
  }, [router, load]);

  // busca enquanto digita (com uma pausa curta)
  useEffect(() => {
    const t = window.setTimeout(() => setQuery(q.trim()), 250);
    return () => window.clearTimeout(t);
  }, [q]);
  useEffect(() => {
    if (tab !== "convidar") return;
    let stop = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mostra "procurando" enquanto a busca nova chega
    setFound(null);
    findClubs(query)
      .then((r) => !stop && setFound(r))
      .catch(() => !stop && setFound([]));
    return () => {
      stop = true;
    };
  }, [tab, query]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const friends = useMemo(() => list?.filter((f) => f.relation === "friend") ?? [], [list]);
  const received = useMemo(() => list?.filter((f) => f.relation === "received") ?? [], [list]);
  const sent = useMemo(() => list?.filter((f) => f.relation === "sent") ?? [], [list]);

  const setRel = (id: string, rel: Relation) => setFound((f) => f?.map((c) => (c.id === id ? { ...c, relation: rel } : c)) ?? null);

  async function invite(c: FriendClub) {
    setBusy(c.id);
    try {
      const rel = await inviteFriend(c.id);
      setRel(c.id, rel);
      setToast(rel === "friend" ? `Agora você e o ${c.name} são amigos!` : `Convite enviado para o ${c.name}`);
      await load();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setToast(code === "P0031" ? "Você tem muitos convites esperando resposta." : code === "P0032" ? "Você chegou ao limite de 200 amigos." : "Não deu para convidar agora.");
    }
    setBusy(null);
  }

  async function answer(c: FriendClub, accept: boolean) {
    setBusy(c.id);
    try {
      await answerInvite(c.id, accept);
      setToast(accept ? `Agora você e o ${c.name} são amigos!` : "Convite recusado");
      await load();
    } catch {
      setToast("Não deu certo. Tente de novo.");
    }
    setBusy(null);
  }

  async function remove(c: FriendClub) {
    setBusy(c.id);
    try {
      await removeFriend(c.id);
      setToast(c.relation === "sent" ? "Convite cancelado" : `${c.name} saiu da sua lista`);
      setRel(c.id, "none");
      await load();
    } catch {
      setToast("Não deu certo. Tente de novo.");
    }
    setBusy(null);
    setConfirm(null);
  }

  const tabs: [Tab, string, number][] = [
    ["amigos", "Amigos", friends.length],
    ["convites", "Convites", received.length],
    ["convidar", "Convidar", 0],
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-3 sm:px-6">
          <Link href="/jogo" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10 text-white" aria-label="Voltar">
            <Icon name="back" className="h-5 w-5" />
          </Link>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sky)]">
            <Icon name="users" className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1 text-white">
            <p className="t-heading truncate">Amigos</p>
            <p className="truncate text-xs font-bold text-white/60">Convide técnicos e dispute o ranking entre amigos</p>
          </div>
          <Link href="/ranking?aba=amigos" className="btn btn-paper btn-sm shrink-0">
            <Icon name="trophy" className="h-4 w-4" />
            <span className="hidden sm:inline">Ranking</span>
          </Link>
        </div>
        <div className="mx-auto grid max-w-3xl grid-cols-3 gap-1 px-3 pb-2 sm:px-6" role="tablist">
          {tabs.map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold ${tab === id ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-white/10 text-white/80"}`}
            >
              {label}
              {n > 0 && (
                <span className={`t-num rounded-full px-1.5 text-[0.65rem] leading-4 ${id === "convites" ? "bg-[var(--red)] text-white" : tab === id ? "bg-[var(--ink)] text-white" : "bg-white/20"}`}>{n}</span>
              )}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-3 pb-16 pt-4 sm:px-6">
        {(tab === null || list === null) && <div className="h-48 animate-pulse rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)]" />}

        {tab === "amigos" && list && (
          <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_5px_0_var(--ink)]">
            {friends.length === 0 ? (
              <div className="p-6 text-center">
                <p className="t-heading">Nenhum amigo ainda</p>
                <p className="mt-1 text-sm text-white/70">Convide outros técnicos e montem um ranking só de vocês.</p>
                <button type="button" onClick={() => setTab("convidar")} className="btn btn-green btn-sm mt-4">
                  Convidar técnicos
                </button>
              </div>
            ) : (
              <ul>
                {friends.map((c) => (
                  <ClubLine key={c.id} c={c}>
                    <Link href="/amistosos" className="btn btn-paper btn-sm shrink-0" title="Marcar amistoso">
                      <Icon name="swap" className="h-4 w-4" />
                      <span className="hidden sm:inline">Amistoso</span>
                    </Link>
                    <button type="button" onClick={() => setConfirm(c)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white" aria-label={`Desfazer amizade com ${c.name}`}>
                      <Icon name="close" className="h-4 w-4" />
                    </button>
                  </ClubLine>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "convites" && list && (
          <>
            <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_5px_0_var(--ink)]">
              <p className="border-b border-white/10 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white/60">Recebidos</p>
              {received.length === 0 ? (
                <p className="p-4 text-sm text-white/70">Nenhum convite esperando resposta.</p>
              ) : (
                <ul>
                  {received.map((c) => (
                    <ClubLine key={c.id} c={c}>
                      <button type="button" disabled={busy === c.id} onClick={() => void answer(c, false)} className="btn btn-paper btn-sm shrink-0">
                        Recusar
                      </button>
                      <button type="button" disabled={busy === c.id} onClick={() => void answer(c, true)} className="btn btn-green btn-sm shrink-0">
                        Aceitar
                      </button>
                    </ClubLine>
                  ))}
                </ul>
              )}
            </section>
            {sent.length > 0 && (
              <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_5px_0_var(--ink)]">
                <p className="border-b border-white/10 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white/60">Enviados · esperando resposta</p>
                <ul>
                  {sent.map((c) => (
                    <ClubLine key={c.id} c={c}>
                      <button type="button" disabled={busy === c.id} onClick={() => void remove(c)} className="btn btn-paper btn-sm shrink-0">
                        Cancelar
                      </button>
                    </ClubLine>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        {tab === "convidar" && <InviteCard />}
        {tab === "convidar" && (
          <section className="overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] text-white shadow-[0_5px_0_var(--ink)]">
            <div className="border-b-[3px] border-[var(--ink)] p-3">
              <label className="flex h-11 items-center gap-2 rounded-xl border-[3px] border-[var(--ink)] bg-[var(--paper)] px-3 text-[var(--ink)]">
                <Icon name="users" className="h-5 w-5 shrink-0 opacity-50" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Digite o nome do time"
                  className="min-w-0 flex-1 bg-transparent text-base font-bold outline-none placeholder:text-[var(--ink)]/40"
                  aria-label="Buscar time"
                  autoComplete="off"
                />
                {q && (
                  <button type="button" onClick={() => setQ("")} aria-label="Limpar busca" className="opacity-50 hover:opacity-100">
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                )}
              </label>
              <p className="mt-2 px-1 text-xs font-bold text-white/55">{query ? `Times com "${query}"` : "Técnicos que chegaram por último"}</p>
            </div>
            {found === null ? (
              <p className="p-4 text-sm text-white/60">Procurando...</p>
            ) : found.length === 0 ? (
              <p className="p-4 text-sm text-white/70">Nenhum time encontrado com esse nome.</p>
            ) : (
              <ul>
                {found.map((c) => (
                  <ClubLine key={c.id} c={c}>
                    {c.relation === "friend" ? (
                      <span className="flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-extrabold text-[var(--grass)]">
                        <Icon name="check" className="h-4 w-4" /> Amigo
                      </span>
                    ) : c.relation === "sent" ? (
                      <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-xs font-extrabold text-white/70">Convidado</span>
                    ) : c.relation === "received" ? (
                      <button type="button" disabled={busy === c.id} onClick={() => void answer(c, true).then(() => setRel(c.id, "friend"))} className="btn btn-green btn-sm shrink-0">
                        Aceitar
                      </button>
                    ) : (
                      <button type="button" disabled={busy === c.id} onClick={() => void invite(c)} className="btn btn-green btn-sm shrink-0">
                        <Icon name="mail" className="h-4 w-4" /> Convidar
                      </button>
                    )}
                  </ClubLine>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(27,16,56,0.75)] p-4 sm:items-center" onClick={() => setConfirm(null)}>
          <div role="dialog" aria-modal className="anim-pop w-full max-w-sm rounded-[24px] border-[3px] border-[var(--ink)] bg-[var(--paper)] p-5 text-center text-[var(--ink)] shadow-[0_6px_0_var(--ink)]" onClick={(e) => e.stopPropagation()}>
            <p className="t-heading text-lg">Desfazer amizade?</p>
            <p className="mt-1 text-sm opacity-75">O {confirm.name} sai da sua lista e do seu ranking de amigos.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirm(null)} className="btn btn-paper">
                Voltar
              </button>
              <button type="button" disabled={busy === confirm.id} onClick={() => void remove(confirm)} className="btn !bg-[var(--red)] !text-white">
                Desfazer
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <p role="status" className="anim-pop fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)] px-3 py-2 text-center text-sm font-extrabold text-[var(--ink)] shadow-[0_4px_0_var(--ink)]">
          {toast}
        </p>
      )}
    </div>
  );
}
