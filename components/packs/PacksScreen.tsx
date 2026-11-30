"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GameCard } from "@/components/cards/GameCard";
import { ExclusiveGem } from "@/components/ui/CardFrame";
import { Icon } from "@/components/ui/Icon";
import { EXCLUSIVES, PACK_RULES, PACK_SOURCES, exclusiveCard, ownedExclusives } from "@/lib/cards/exclusive";
import { getMyClub, getSession, type Club } from "@/lib/club/api";
import { decodeKit, type Kit } from "@/lib/club/identity";
import { CARD_TIERS, type CardTier } from "@/lib/game-config";
import { openPack, type PackResult } from "@/lib/packs";
import { PackArt } from "./PackArt";
import { PackOpening } from "./PackOpening";
import { POSITION_NAMES } from "@/lib/cards/generate";

/** Tela dos Pacotes de Recompensa: abrir, garantia e a coleção de exclusivas. */
export function PacksScreen() {
  const router = useRouter();
  const [club, setClub] = useState<Club | null>(null);
  const [opening, setOpening] = useState<{ result: PackResult | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const s = await getSession();
      if (!s) return router.replace("/entrar");
      // sempre do banco: pacotes chegam pelo fim de temporada, copas, baú...
      const c = await getMyClub(s, { fresh: true }).catch(() => getMyClub(s));
      if (!c) return router.replace("/clube/novo");
      if (!c.squad) return router.replace("/peneira");
      setClub(c);
    })();
  }, [router]);

  const kit = useMemo(() => (club ? decodeKit(club.kit) : null), [club]);
  const owned = useMemo(() => ownedExclusives(club?.won), [club]);

  async function open() {
    if (!club || (club.packs ?? 0) < 1 || opening?.result === null) return;
    setError(null);
    setOpening({ result: null });
    try {
      const result = await openPack();
      setOpening({ result });
      // clube novo (moedas, pacotes, carta no elenco) para esta e as outras telas
      const s = await getSession();
      const fresh = s ? await getMyClub(s, { fresh: true }).catch(() => null) : null;
      setClub((c) =>
        fresh ??
        (c && {
          ...c,
          packs: result.packs,
          coins: c.coins + (result.kind === "coins" ? result.coins : 0),
          won: result.kind === "card" ? [...c.won, { round: -1, idx: result.card, ends_at: new Date().toISOString() }] : c.won,
        }),
      );
    } catch (e) {
      setOpening(null);
      setError((e as { code?: string }).code === "P0013" ? "Você não tem pacotes agora. Ganhe mais jogando!" : "Não deu para abrir agora. Tente de novo.");
      const s = await getSession();
      if (s) setClub(await getMyClub(s, { fresh: true }).catch(() => club));
    }
  }

  if (!club || !kit) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--ink)] border-t-[var(--sun)]" aria-label="Carregando" />
      </div>
    );
  }

  const packs = club.packs ?? 0;
  const missI = EXCLUSIVES.filter((d) => d.tier === "idolo" && !owned.has(d.id)).length;
  const missF = EXCLUSIVES.filter((d) => d.tier === "fenomeno" && !owned.has(d.id)).length;
  const toI = Math.max(1, PACK_RULES.pityIdolo - (club.pity_i ?? 0));
  const toF = Math.max(1, PACK_RULES.pityFenomeno - (club.pity_f ?? 0));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-3 sm:px-6">
          <Link href="/jogo" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10 text-white" aria-label="Voltar">
            <Icon name="back" className="h-5 w-5" />
          </Link>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border-[3px] border-[var(--ink)] bg-[var(--hot)]">
            <PackArt className="h-9 w-7" />
          </span>
          <div className="min-w-0 flex-1 text-white">
            <p className="t-heading truncate">Pacotes de Recompensa</p>
            <p className="truncate text-xs font-bold text-white/60">
              {packs ? `${packs} ${packs === 1 ? "pacote guardado" : "pacotes guardados"}` : "Ganhe pacotes jogando"} · coleção {owned.size}/{EXCLUSIVES.length}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-3 pb-16 pt-4 sm:px-6">
        {/* abrir */}
        <section className="relative overflow-hidden rounded-[24px] border-[3px] border-[var(--ink)] bg-[linear-gradient(160deg,#3b2a8f,#1b1038)] p-4 text-white shadow-[0_5px_0_var(--ink)] sm:p-6">
          <div aria-hidden className="win-rays pointer-events-none absolute -left-24 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 opacity-40 sm:left-0" />
          <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <div className="relative shrink-0">
              {packs > 1 && <PackArt className="absolute left-3 top-2 h-52 w-36 -rotate-6 opacity-70" />}
              <PackArt className={`relative h-56 w-40 drop-shadow-[0_6px_0_var(--ink)] ${packs ? "pack-idle" : "opacity-40 grayscale"}`} />
              <span className="t-num absolute -right-2 -top-2 flex h-12 min-w-12 items-center justify-center rounded-full border-[3px] border-[var(--ink)] bg-[var(--sun)] px-2 text-2xl text-[var(--ink)] shadow-[0_3px_0_var(--ink)]">
                {packs}
              </span>
            </div>
            <div className="w-full text-center sm:text-left">
              <p className="t-display text-3xl [text-shadow:0_3px_0_var(--ink)]">Abra e torça!</p>
              <p className="mt-1 text-sm text-white/80">
                Cada pacote dá <b>moedas</b> ou, com sorte, uma carta exclusiva <b className="text-[#86efac]">Ídolo</b> ou <b className="pack-rainbow-text">Fenômeno</b>, que já vem no nível máximo.
              </p>
              <button type="button" onClick={() => void open()} disabled={!packs || opening !== null} className="btn btn-green mt-4 w-full text-lg sm:w-auto sm:px-10">
                {packs ? "Abrir pacote" : "Sem pacotes agora"}
              </button>
              {error && <p className="mt-2 text-sm font-bold text-[var(--sun)]">{error}</p>}
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-white/60 sm:justify-start">
                <Icon name="shield" className="h-3.5 w-3.5" /> Pacotes não se compram: só se ganham jogando.
              </p>
            </div>
          </div>
        </section>

        {/* garantia */}
        <section className="grid gap-3 sm:grid-cols-2">
          <Pity tier="idolo" left={toI} total={PACK_RULES.pityIdolo} chance={PACK_RULES.chance.idolo} complete={missI === 0} />
          <Pity tier="fenomeno" left={toF} total={PACK_RULES.pityFenomeno} chance={PACK_RULES.chance.fenomeno} complete={missF === 0} />
        </section>

        {/* coleção */}
        {(["idolo", "fenomeno"] as const).map((t) => (
          <section key={t}>
            <p className="t-heading mb-3 flex items-center gap-2 text-white">
              <span className="h-6 w-6">
                <ExclusiveGem tier={t} />
              </span>
              {t === "idolo" ? "Ídolos" : "Fenômenos"}
              <span className="text-sm text-white/50">
                {EXCLUSIVES.filter((d) => d.tier === t && owned.has(d.id)).length}/{EXCLUSIVES.filter((d) => d.tier === t).length}
              </span>
            </p>
            <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:grid-cols-4">
              {EXCLUSIVES.filter((d) => d.tier === t).map((d) => (
                <div key={d.id} className="flex w-full flex-col items-center gap-1.5 text-center">
                  {owned.has(d.id) ? (
                    <GameCard card={exclusiveCard(d.id)} kit={kit} tag={club.tag} className="!text-[clamp(9px,2.9vw,13px)]" />
                  ) : (
                    <LockedCard tier={t} name={d.name} kit={kit} />
                  )}
                  <p className="text-[0.68rem] font-bold leading-tight text-white/60">
                    {POSITION_NAMES[d.position]} · {d.style}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* como ganhar */}
        <section className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_4px_0_var(--ink)]">
          <p className="t-heading mb-2">Como ganhar pacotes</p>
          <ul className="divide-y divide-white/10">
            {PACK_SOURCES.map((s) => (
              <li key={s.label} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="text-white/85">{s.label}</span>
                <span className="t-num shrink-0 rounded-lg bg-white/10 px-2 py-0.5 text-[var(--sun)]">{s.packs}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-white/55">
            Sem repetidas: o pacote só traz exclusivas que você ainda não tem. Com a coleção completa, cada pacote paga {PACK_RULES.coinsComplete[0]} a {PACK_RULES.coinsComplete[1]} moedas.
          </p>
        </section>
      </div>

      {opening && (
        <PackOpening
          result={opening.result}
          kit={kit}
          tag={club.tag}
          owned={owned}
          left={club.packs ?? 0}
          onAgain={() => {
            setOpening(null);
            window.setTimeout(() => void open(), 30);
          }}
          onClose={() => setOpening(null)}
        />
      )}
    </div>
  );
}

function Pity({ tier, left, total, chance, complete }: { tier: CardTier; left: number; total: number; chance: number; complete: boolean }) {
  const fen = tier === "fenomeno";
  const pct = Math.round(((total - left) / total) * 100);
  return (
    <div className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_4px_0_var(--ink)]">
      <div className="flex items-center gap-3">
        <span className="h-10 w-10 shrink-0">
          <ExclusiveGem tier={tier} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold leading-tight">{CARD_TIERS[tier].label}</p>
          <p className="text-xs text-white/65">
            {complete ? "Coleção completa!" : left <= 1 ? "Garantido no próximo pacote!" : `Garantido em até ${left} pacotes`} · {String(chance * 100).replace(".", ",")}% por pacote
          </p>
        </div>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[var(--ink)] bg-black/40">
        <div className={`h-full rounded-full ${fen ? "bg-[linear-gradient(90deg,#ff4f8b,#ffd23f,#3ec5ff,#8b5cf6)]" : "bg-[linear-gradient(90deg,#22c55e,#ffd23f)]"}`} style={{ width: `${complete ? 100 : pct}%` }} />
      </div>
    </div>
  );
}

/** Carta ainda não conquistada: moldura da raridade com a silhueta. */
function LockedCard({ tier, name, kit }: { tier: CardTier; name: string; kit: Kit }) {
  void kit;
  return (
    <div className={`pcard pcard-${tier} pcard-locked !text-[clamp(9px,2.9vw,13px)]`} aria-label={`${name}: ainda não conquistada`}>
      <div className="pcard-inner items-center justify-center">
        <div className="pcard-pattern" />
        <svg viewBox="0 0 100 100" className="relative z-[1] mt-[1.5em] h-[6.5em] w-[6.5em]" aria-hidden>
          <path d="M14 100 Q16 76 50 72 Q84 76 86 100Z M26 38 Q26 14 50 14 Q74 14 74 38 L74 50 Q74 68 50 68 Q26 68 26 50Z" fill="#1b1038" opacity="0.55" />
          <text x="50" y="52" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" opacity="0.85">?</text>
        </svg>
        <span className="relative z-[2] mx-[0.3em] mt-[0.6em] block w-[90%] truncate rounded-[0.35em] border-[0.13em] border-[var(--ink)] bg-[var(--ink)] py-[0.2em] text-center text-[0.82em] font-extrabold text-white">{name}</span>
        <span className="relative z-[2] mt-[0.5em] flex items-center gap-[0.3em] text-[0.7em] font-extrabold uppercase text-[var(--ink)]/70">
          <Icon name="lock" className="h-[1.1em] w-[1.1em]" /> Bloqueada
        </span>
      </div>
    </div>
  );
}
