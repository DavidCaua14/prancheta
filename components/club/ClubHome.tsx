"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { MascotTipInline } from "@/components/game/MascotTip";
import { GameCard } from "@/components/cards/GameCard";
import { MiniPitch } from "@/components/cards/MiniPitch";
import { ArtImg } from "@/components/ui/ArtImg";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/lib/club/api";
import { checkAdmin } from "@/lib/admin";
import { currentInvites, onInvites } from "@/lib/friends";
import { decodeCrest, decodeKit } from "@/lib/club/identity";
import { clockAt, clubMatchXp, fmtCountdown, fmtKickoff, matchAt, matchDone, standings } from "@/lib/league/data";
import { levelFromXp } from "@/lib/cards/evolution";
import { CARD_TIERS, isExclusiveTier } from "@/lib/game-config";
import { divisionInfo } from "@/lib/league/divisions";
import { useLeague, useNow } from "@/lib/league/useLeague";
import { SeasonSummary } from "@/components/league/SeasonSummary";
import { PENDING_INVITE } from "@/lib/friendly/core";
import { scoreAt } from "@/components/league/LeagueHub";
import { clubCards } from "@/lib/cards/squad";
import { FORMATIONS, strength } from "@/lib/tactics/formations";
import { POSTURES, lineupFor } from "@/lib/tactics/lineup";
import { CrestSvg } from "./CrestSvg";
import { ClubTab } from "./ClubTab";
import { RankingTeaser } from "@/components/ranking/RankingTeaser";
import { AwayCard } from "@/components/daily/AwayCard";
import { derbyIndex, fatigueLoss, fatigueOn, startStreaks } from "@/lib/league/core";
import { DERBY_COINS } from "@/lib/scoring";
import { AchievementsTeaser } from "@/components/achievements/AchievementsTeaser";
import { PacksTeaser } from "@/components/packs/PacksTeaser";
import { FirstSteps } from "@/components/steps/FirstSteps";
import { MitoTeaser } from "@/components/shop/MitoTeaser";
import { parseCardStyles } from "@/lib/cosmetics";
import { DailyPanel } from "@/components/daily/DailyPanel";
import { claimGifts, collectHomeIncome } from "@/lib/club/structure";
import { GiftReveal } from "@/components/club/GiftReveal";

type Tab = "inicio" | "elenco" | "jogos" | "leilao" | "clube";

const NAV: { id: Tab; label: string; icon: string; fallback: IconName }[] = [
  { id: "inicio", label: "Início", icon: "icon-inicio", fallback: "home" },
  { id: "elenco", label: "Elenco", icon: "icon-elenco", fallback: "cards" },
  { id: "jogos", label: "Jogos", icon: "icon-ao-vivo", fallback: "tv" },
  { id: "leilao", label: "Leilão", icon: "icon-leilao", fallback: "gavel" },
  { id: "clube", label: "Clube", icon: "icon-clube", fallback: "shield" },
];

/** Topo das abas Elenco e Clube: botão de voltar para o Início. */
function BackBar({ title, onBack, className = "" }: { title: string; onBack: () => void; className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-white ${className}`}>
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10"
        aria-label="Voltar para o início"
      >
        <Icon name="back" className="h-5 w-5" />
      </button>
      <p className="t-heading text-xl">{title}</p>
    </div>
  );
}

/** Ícone com reserva: arte própria, depois arte alternativa, depois ícone SVG. */
function NavIcon({ icon, alt, fallback, className }: { icon: string; alt?: string; fallback: IconName; className: string }) {
  const emoji = (
    <span className={`${className} flex items-center justify-center`}>
      <Icon name={fallback} className="h-[70%] w-[70%]" />
    </span>
  );
  return (
    <ArtImg
      name={icon}
      eager
      className={`${className} object-contain`}
      fallback={alt ? <ArtImg name={alt} eager className={`${className} object-contain`} fallback={emoji} /> : emoji}
    />
  );
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_5px_0_var(--ink)] ${className}`}>
      {children}
    </section>
  );
}

function Soon({ title, text }: { title: string; text: string }) {
  return (
    <Panel className="flex flex-col items-center px-6 py-12 text-center">
      <span className="tag">Em breve</span>
      <h2 className="t-display mt-4 text-2xl">{title}</h2>
      <p className="mt-2 max-w-sm text-white/70">{text}</p>
    </Panel>
  );
}

/** Barra de XP do nível atual + o que entra no fim da temporada. */
function XpBar({ xp, pending, maxLevel }: { xp: number; pending: number; maxLevel: number }) {
  const max = maxLevel;
  const now = levelFromXp(xp, max);
  const after = levelFromXp(xp + pending, max);
  const pct = now.max ? 100 : Math.round((now.into / now.need) * 100);
  const pctAfter = now.max ? 100 : after.level > now.level ? 100 : Math.round(((now.into + pending) / now.need) * 100);
  return (
    <div className="w-full max-w-[9.5rem] text-[0.62rem] font-extrabold leading-tight text-white/80">
      <div className="relative h-2 overflow-hidden rounded-full border border-[var(--ink)] bg-black/40" aria-hidden>
        <div className="absolute inset-y-0 left-0 bg-[var(--sun)]/45" style={{ width: `${pctAfter}%` }} />
        <div className="absolute inset-y-0 left-0 bg-[var(--sun)]" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-0.5 flex justify-between gap-1">
        <span>{now.max ? "Nível máximo" : `${now.into}/${now.need} XP`}</span>
        {pending > 0 && !now.max && (
          <span className={after.level > now.level ? "text-[var(--grass)]" : "text-[var(--sun)]"}>{after.level > now.level ? `Nv ${after.level}!` : `+${pending}`}</span>
        )}
      </p>
    </div>
  );
}

/** Tela inicial do jogo (protótipo). */
/** Tela larga (computador, ≥ 1024 px): muda onde ficam Ranking, Pacotes e Conquistas. */
const WIDE = "(min-width: 1024px)";
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

export function ClubHome({ mascot }: { mascot: ReactNode }) {
  const router = useRouter();
  const { club, data: league, joining, season, dismissSeason, reload } = useLeague();
  const now = useNow(1000);
  const wide = useWide();
  const [tab, setTabState] = useState<Tab>("inicio");
  // aba na URL (/jogo?aba=elenco): abrir pelo link, e o "voltar" do celular/navegador volta para o Início
  useEffect(() => {
    const read = () => {
      const a = new URLSearchParams(window.location.search).get("aba");
      setTabState(a === "clube" || a === "elenco" ? a : "inicio");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    window.scrollTo({ top: 0 });
    const url = t === "inicio" ? "/jogo" : `/jogo?aba=${t}`;
    if (window.location.pathname + window.location.search === url) return;
    // Início é a base: sair de uma aba volta no histórico (se ela foi aberta daqui), senão substitui
    if (t === "inicio" && window.history.state?.pranchetaTab) window.history.back();
    else window.history.pushState({ ...window.history.state, pranchetaTab: t !== "inicio" }, "", url);
  }, []);
  const [isNew, setIsNew] = useState(false);
  // convites de amizade pendentes (chegam no ping de presença, sem consulta extra)
  const [invites, setInvites] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- último valor recebido nesta aba
    setInvites(currentInvites()?.invites ?? 0);
    return onInvites((s) => setInvites(s.invites));
  }, []);
  // botão do painel admin (o banco confere de novo em cada consulta do painel)
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (!club) return;
    let stop = false;
    void checkAdmin(club.id).then((v) => !stop && setIsAdmin(v));
    return () => {
      stop = true;
    };
  }, [club]);
  const [toast, setToast] = useState<string | null>(null);

  // renda dos jogos em casa já encerrados (estádio, lanchonete, loja): o servidor confere e paga
  const clubId = club?.squad ? club.id : null;
  useEffect(() => {
    if (!clubId) return;
    let stop = false;
    void collectHomeIncome().then(async (got) => {
      if (stop || got <= 0) return;
      setToast(`Renda dos jogos em casa: +${got.toLocaleString("pt-BR")} moedas!`);
      await reload({ fresh: true });
    });
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- uma vez por abertura da tela
  }, [clubId]);

  // presente de boas-vindas (5.000 moedas, uma vez por clube): o banco credita e a sede comemora
  const [gift, setGift] = useState<number | null>(null);
  useEffect(() => {
    if (!clubId) return;
    let stop = false;
    void claimGifts(clubId).then(async (got) => {
      if (stop || got <= 0) return;
      setGift(got);
      await reload({ fresh: true });
    });
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- uma vez por clube
  }, [clubId]);

  // convite de amistoso aberto antes de entrar / montar o clube: volta para ele
  useEffect(() => {
    if (!club?.squad) return;
    let next: string | null = null;
    try {
      next = localStorage.getItem(PENDING_INVITE);
      if (next) localStorage.removeItem(PENDING_INVITE);
    } catch {}
    if (next?.startsWith("/amistosos")) router.push(next);
  }, [club?.squad, router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê ?novo=1 da URL uma vez
    setIsNew(new URLSearchParams(window.location.search).has("novo"));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const cards = useMemo(() => (club ? clubCards(club.id, club.squad, club.xp, club.won) : []), [club]);
  // meu jogo ao vivo ou o próximo, e minha posição
  const minute = Math.floor(now / 60_000);
  const leagueInfo = useMemo(() => {
    if (!league || !club || club.league_slot === null) return null;
    const clock = clockAt(league, minute * 60_000);
    const slot = club.league_slot;
    const find = (r: number) => matchAt(league, r, league.fixtures[r - 1].findIndex((f) => f.home === slot || f.away === slot));
    const liveMatch = clock.live ? find(clock.live) : null;
    const target = liveMatch && !matchDone(liveMatch, minute * 60_000) ? liveMatch : clock.next ? find(clock.next) : null;
    const pos = standings(league, minute * 60_000).findIndex((r) => r.slot === slot) + 1;
    return { target, pos, total: league.kickoffs.length };
  }, [league, club, minute]);
  // XP ganho nos jogos desta temporada (entra no elenco quando a temporada fecha)
  const pending = useMemo(() => (league && club ? clubMatchXp(league, club.id, minute * 60_000) : null), [league, club, minute]);

  if (!club) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--ink)] border-t-[var(--sun)]" aria-label="Carregando" />
      </div>
    );
  }

  const crest = decodeCrest(club.crest);
  const kit = decodeKit(club.kit);
  const lineup = lineupFor(club.lineup, cards);
  // cansaço dos titulares para a próxima rodada (só ligas novas)
  const nextRound = league && fatigueOn(league) && club.league_slot !== null ? clockAt(league, now).next : null;
  const tiredCount = nextRound && league ? [...startStreaks(league, club.league_slot!, nextRound, lineup.xi).values()].filter((s) => fatigueLoss(s) > 0).length : 0;
  const formation = FORMATIONS[lineup.formation];
  const xiCards = lineup.xi.map((i) => cards[i]);
  const benchCards = cards.filter((_, i) => !lineup.xi.includes(i));
  const ovr = strength(formation, xiCards).ovr;
  const goLineup = () => router.push("/escalacao");
  const div = divisionInfo(league?.league.division ?? club.division);

  // Ranking, Pacotes e Conquistas: no computador, embaixo dos atalhos (esquerda);
  // no celular, depois do time titular e antes dos Primeiros passos. Montados uma vez só.
  const cardStyles = parseCardStyles(club.card_styles);
  const progress = (
    <>
      {club.squad && <MitoTeaser kit={kit} tag={club.tag} />}
      <RankingTeaser />
      {club.squad && <PacksTeaser club={club} />}
      <AchievementsTeaser />
    </>
  );

  const tiles: { label: string; icon: string; alt?: string; fallback: IconName; action: () => void; ready?: boolean }[] = [
    { label: "Elenco", icon: "icon-elenco", fallback: "cards", action: () => setTab("elenco"), ready: true },
    { label: "Escalação", icon: "icon-tatica", fallback: "clipboard", action: goLineup, ready: true },
    { label: "Liga", icon: "icon-liga", alt: div.art, fallback: "trophy", action: () => router.push("/liga"), ready: true },
    { label: "Treino", icon: "icon-treino", fallback: "whistle", action: () => router.push("/partida"), ready: true },
    { label: "Amistosos", icon: "icon-pvp", fallback: "swap", action: () => router.push("/amistosos"), ready: true },
    { label: "Leilão", icon: "icon-leilao", fallback: "gavel", action: () => router.push("/leilao"), ready: true },
    { label: "Copas", icon: "trophy-copa-varzea", fallback: "trophy", action: () => router.push("/copas"), ready: true },
    { label: "Eventos", icon: "icon-eventos", fallback: "star", action: () => router.push("/eventos"), ready: true },
    { label: "Loja", icon: "icon-loja", alt: "icon-moeda", fallback: "bolt", action: () => router.push("/loja"), ready: true },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      {season && <SeasonSummary season={season} clubName={club.name} onClose={dismissSeason} />}
      {gift && !season && <GiftReveal amount={gift} clubName={club.name} onClose={() => setGift(null)} />}
      {/* barra de status */}
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-3 sm:px-6">
          <span className="hidden lg:block">
            <Logo />
          </span>
          <span className="hidden h-8 w-px bg-white/15 lg:block" />
          <CrestSvg crest={crest} tag={club.tag} className="h-11 w-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="t-heading truncate text-white">{club.name}</p>
            <p className="truncate text-xs font-bold text-white/60">
              {div.short}{league ? ` · Grupo #${league.league.id}` : ""}
              {leagueInfo?.pos ? ` · ${leagueInfo.pos}º lugar` : ""}
            </p>
          </div>
          <Link
            href={invites ? "/amigos?aba=convites" : "/amigos"}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10 text-white"
            aria-label={invites ? `Amigos: ${invites} ${invites === 1 ? "convite novo" : "convites novos"}` : "Amigos"}
            title="Amigos"
          >
            <Icon name="users" className="h-5 w-5" />
            {invites > 0 && (
              <span className="t-num absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--red)] px-1 text-[0.6rem] text-white">{invites}</span>
            )}
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-[var(--hot)] text-white"
              aria-label="Painel admin"
              title="Painel admin"
            >
              <Icon name="shield" className="h-5 w-5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => router.push("/loja")}
            className="flex h-10 shrink-0 items-center gap-1 rounded-xl border-[3px] border-[var(--ink)] bg-white/10 px-1.5 text-white sm:px-2"
            aria-label={`${club.coins ?? 0} moedas — abrir a loja`}
          >
            <ArtImg name="icon-moeda" className="h-5 w-5 object-contain" fallback={<span className="h-4 w-4 rounded-full border-2 border-[var(--ink)] bg-[var(--sun)]" />} />
            <span className="t-num text-sm leading-none text-[var(--sun)] sm:text-lg">
              {(club.coins ?? 0) >= 10000 ? `${Math.floor((club.coins ?? 0) / 1000)}k` : (club.coins ?? 0).toLocaleString("pt-BR")}
            </span>
          </button>
          <span className="flex shrink-0 flex-col items-center rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)] px-2.5 py-0.5 text-[var(--ink)]">
            <span className="text-[0.55rem] font-extrabold uppercase leading-none tracking-wider">OVR</span>
            <span className="t-num text-lg leading-none">{ovr}</span>
          </span>
          <nav aria-label="Seções" className="ml-2 hidden gap-1 lg:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => (n.id === "jogos" ? router.push("/liga?aba=jogos") : n.id === "leilao" ? router.push("/leilao") : setTab(n.id))}
                aria-current={tab === n.id ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold transition-colors ${
                  tab === n.id ? "bg-[var(--sun)] text-[var(--ink)]" : "text-white/80 hover:bg-white/10"
                }`}
              >
                <NavIcon icon={n.icon} fallback={n.fallback} className="h-6 w-6" />
                {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-3 pb-28 pt-4 sm:px-6 lg:pb-10">
        {isNew && tab === "inicio" && (
          <MascotTipInline mascot={mascot} always>
            Elenco fechado! O {club.name} já está na Liga da Várzea, com rodadas de 2 em 2 horas. Enquanto o primeiro jogo
            não chega, ajuste a escalação ou faça um treino.
          </MascotTipInline>
        )}

        {tab === "inicio" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6">
            <div className="flex min-w-0 flex-col gap-4">
              <AwayCard clubId={club.id} pos={leagueInfo?.pos ?? null} coins={club.coins ?? 0} />
              {/* próxima partida (liga) */}
              <Panel className="relative overflow-hidden !p-0">
                <div className="pitch absolute inset-0 opacity-25" aria-hidden />
                {(() => {
                  const m = leagueInfo?.target;
                  if (!m) {
                    return (
                      <div className="relative p-5 text-center">
                        <span className="tag bg-[var(--sky)]">{div.name}</span>
                        <p className="mt-3 font-bold">{joining ? "Procurando uma vaga na liga..." : "Carregando a tabela..."}</p>
                      </div>
                    );
                  }
                  const s = scoreAt(m, now);
                  const live = s.status === "vivo";
                  return (
                    <div className="relative p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`tag ${live ? "bg-[var(--red)] text-white" : "bg-[var(--sky)]"}`}>{live ? (
                            <>
                              <Icon name="dot" className="h-2.5 w-2.5" /> Ao vivo
                            </>
                          ) : (
                            "Próximo jogo"
                          )}</span>
                        <span className="text-xs font-extrabold text-white/70">
                          {div.name} · Rodada {m.round}/{leagueInfo.total}
                        </span>
                      </div>
                      {league && derbyIndex(league, m.round) === m.index && (
                        <p className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border-[3px] border-[var(--ink)] bg-[var(--hot)] px-3 py-1.5 text-center text-xs font-extrabold text-white shadow-[0_3px_0_var(--ink)]">
                          <Icon name="swap" className="h-4 w-4 shrink-0" /> Clássico da rodada: pontos em dobro no ranking e +{DERBY_COINS} moedas se vencer
                        </p>
                      )}
                      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        {[m.home, null, m.away].map((t, k) =>
                          t ? (
                            <div key={k} className="flex min-w-0 flex-col items-center text-center">
                              <CrestSvg crest={t.crest} tag={t.tag} className="h-20 w-[72px] sm:h-24 sm:w-[86px]" />
                              <p className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-tight">{t.name}</p>
                              {t.bot && <span className="mt-0.5 rounded bg-white/15 px-1 text-[0.55rem] font-extrabold uppercase">CPU</span>}
                            </div>
                          ) : (
                            <div key={k} className="flex flex-col items-center">
                              {live ? (
                                <span className="t-num rounded-lg bg-[var(--ink)] px-3 py-1 text-3xl">
                                  {s.score[0]}-{s.score[1]}
                                </span>
                              ) : (
                                <span className="t-display text-3xl text-[var(--sun)]">VS</span>
                              )}
                              <span className="t-num mt-1 rounded-lg bg-[var(--ink)] px-2 py-0.5 text-xs">{live ? s.clock : fmtKickoff(m.kickoff)}</span>
                              {!live && <span className="mt-1 text-[0.7rem] font-extrabold text-[var(--sun)]">em {fmtCountdown(m.kickoff - now)}</span>}
                            </div>
                          ),
                        )}
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        <button type="button" onClick={goLineup} className="btn btn-paper">
                          Escalação
                        </button>
                        <button type="button" onClick={() => router.push(`/liga/jogo?r=${m.round}&i=${m.index}`)} className={`btn ${live ? "btn-green" : "btn-paper"}`}>
                          {live ? "Assistir ao vivo" : "Ver jogo"}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </Panel>

              {/* baú e missões do dia */}
              {club.squad && <DailyPanel clubName={club.name} onCoins={() => void reload({ fresh: true })} />}

              {/* atalhos */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {tiles.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={t.action}
                    className="relative flex flex-col items-center rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--paper)] px-1 pb-2.5 pt-3 text-[var(--ink)] shadow-[0_4px_0_var(--ink)] transition-transform active:translate-y-1 active:shadow-[0_1px_0_var(--ink)]"
                  >
                    {!t.ready && (
                      <span className="absolute right-1.5 top-1.5 rounded bg-[var(--ink)] px-1 text-[0.55rem] font-extrabold uppercase text-white">
                        breve
                      </span>
                    )}
                    <NavIcon icon={t.icon} alt={t.alt} fallback={t.fallback} className="h-10 w-10 sm:h-14 sm:w-14" />
                    <span className="mt-1.5 text-[0.7rem] font-extrabold sm:text-sm">{t.label}</span>
                  </button>
                ))}
              </div>
              {wide && progress}
            </div>

            {/* coluna do clube: time titular e progresso (no computador, ao lado do jogo do dia) */}
            <div className="flex min-w-0 flex-col gap-4">
              <Panel>
                <div className="mb-2 flex items-center justify-between">
                  <p className="t-heading">Time titular</p>
                  <button type="button" onClick={goLineup} className="text-xs font-extrabold text-[var(--sun)]">
                    Editar escalação <Icon name="arrow-right" className="inline h-3.5 w-3.5 align-[-2px]" />
                  </button>
                </div>
                <MiniPitch
                  cards={xiCards}
                  kit={kit}
                  slots={formation.slots}
                  captain={cards[lineup.captain]}
                  showFit
                  className="mx-auto max-w-[380px] text-[clamp(10px,3vw,13px)] lg:text-[12px]"
                />
                <p className="mt-2 text-center text-xs font-bold text-white/60">
                  {formation.name} · {POSTURES[lineup.posture].label} · OVR {ovr}
                </p>
                {tiredCount > 0 && (
                  <button type="button" onClick={goLineup} className="mx-auto mt-1 flex items-center gap-1 text-[0.7rem] font-bold text-white/55 hover:text-white/80">
                    <span className="inline-block h-1.5 w-5 overflow-hidden rounded-full bg-white/15">
                      <span className="block h-full w-2/3 rounded-full bg-[var(--sun-2)]" />
                    </span>
                    {tiredCount} {tiredCount === 1 ? "titular cansado" : "titulares cansados"} · ver escalação
                  </button>
                )}
              </Panel>
              {!wide && progress}
              {club.squad && <FirstSteps clubId={club.id} onReward={() => void reload({ fresh: true })} />}
            </div>
          </div>
        )}

        {tab === "elenco" && (
          <div className="flex flex-col gap-4">
            <BackBar title="Elenco" onBack={() => setTab("inicio")} />
            <MitoTeaser kit={kit} tag={club.tag} compact />
            <Panel className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-[var(--sun)] text-[var(--ink)]">
                <Icon name="bolt" className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="t-heading">Evolução das cartas</p>
                <p className="mt-0.5 text-sm text-white/75">
                  Cada jogo da liga dá XP: jogar, nota boa, gol, assistência e vitória. Banco também treina. O XP entra no elenco
                  quando a temporada fecha (+40 no acesso, +60 no título). Cada carta tem o seu potencial (&quot;Pot&quot; na carta): o nível
                  e o overall máximos dela — jovens costumam ir mais longe. O teto das cartas Base é nível {CARD_TIERS.base.maxLevel} e overall{" "}
                  {CARD_TIERS.base.maxOverall}, mas poucas chegam lá.
                </p>
                {pending && pending.games > 0 && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1 text-xs font-extrabold text-[var(--sun)]">
                    <Icon name="clock" className="h-3.5 w-3.5" /> +{pending.xp.reduce((a, b) => a + b, 0)} XP a receber em {pending.games} {pending.games === 1 ? "jogo" : "jogos"} desta temporada
                  </p>
                )}
              </div>
            </Panel>
            {[
              ["Titulares", xiCards],
              ["Reservas", benchCards],
            ].map(([title, list]) => (
              <Panel key={title as string}>
                <p className="t-heading mb-3">
                  {title as string} <span className="text-sm text-white/50">({(list as typeof cards).length})</span>
                </p>
                <div className="grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
                  {(list as typeof cards).map((c) => {
                    const i = cards.indexOf(c);
                    return (
                      <div key={c.key} className="flex w-full flex-col items-center gap-1.5">
                        <GameCard card={c} kit={kit} tag={club.tag} skin={cardStyles.get(i) ?? 0} className="!text-[clamp(8px,2.45vw,12px)]" />
                        <XpBar xp={isExclusiveTier(c.tier) ? 1e6 : (club.xp?.[i] ?? 0)} pending={isExclusiveTier(c.tier) ? 0 : (pending?.xp[i] ?? 0)} maxLevel={c.maxLevel ?? CARD_TIERS[c.tier ?? "base"].maxLevel} />
                      </div>
                    );
                  })}
                </div>
              </Panel>
            ))}
          </div>
        )}

        {tab === "jogos" && <Soon title="Calendário" text="Rodadas da liga, copas e amistosos, com a partida ao vivo e a narração lance a lance." />}

        {tab === "clube" && <BackBar title="Meu clube" onBack={() => setTab("inicio")} className="mb-4" />}
        {tab === "clube" && (
          <ClubTab
            club={club}
            onChanged={() => reload({ fresh: true })}
            onSignOut={async () => {
              await signOut();
              router.replace("/");
            }}
          />
        )}
      </div>

      {/* menu inferior (celular) */}
      <nav
        aria-label="Menu do jogo"
        className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-[var(--ink)] bg-[var(--night-2)] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => (n.id === "jogos" ? router.push("/liga?aba=jogos") : n.id === "leilao" ? router.push("/leilao") : setTab(n.id))}
                aria-current={tab === n.id ? "page" : undefined}
                className={`flex w-full flex-col items-center gap-0.5 py-2 text-[0.68rem] font-extrabold ${
                  tab === n.id ? "text-[var(--sun)]" : "text-white/65"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    tab === n.id ? "border-[3px] border-[var(--ink)] bg-[var(--sun)]" : ""
                  }`}
                >
                  <NavIcon icon={n.icon} fallback={n.fallback} className="h-7 w-7" />
                </span>
                {n.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {toast && (
        <div
          role="status"
          className="anim-pop fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-3 text-center text-sm font-extrabold text-[var(--ink)] shadow-[0_5px_0_var(--ink)] lg:bottom-8"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
