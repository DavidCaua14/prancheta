"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GameCard } from "@/components/cards/GameCard";
import { FichaIcon, FramedCrest, Selo, StyledName } from "@/components/cosmetics/Cosmetics";
import { ArtImg } from "@/components/ui/ArtImg";
import { Icon } from "@/components/ui/Icon";
import { exclusiveCard } from "@/lib/cards/exclusive";
import { clubCards } from "@/lib/cards/squad";
import { getMyClub, getSession, type Club } from "@/lib/club/api";
import { decodeCrest, decodeKit } from "@/lib/club/identity";
import { CARD_COLLECTION, CARD_PACKS, COSMETICS, SHOP_PACKS, cosmetic, fmtBRL, owns, parseCardStyles, parseLook, type Cosmetic, type ShopPack } from "@/lib/cosmetics";
import { buyCosmetic, equipLook, setCardStyle, startCheckout } from "@/lib/shop";

type Tab = "cartas" | "pacotes" | "itens" | "visual";
const fmt = (n: number) => n.toLocaleString("pt-BR");

/**
 * Loja de Fichas: pacotes pagos (Mercado Pago) com Fichas + estilo de carta,
 * itens visuais comprados com Fichas e "Meu visual" para equipar. Tudo é só
 * aparência: nada muda a força do time.
 */
export function ShopHub() {
  const router = useRouter();
  const [club, setClub] = useState<Club | null>(null);
  const [tab, setTab] = useState<Tab>("cartas");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [paid, setPaid] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const s = await getSession();
    if (!s) return null;
    const c = await getMyClub(s, { fresh: true }).catch(() => null);
    if (c) setClub(c);
    return c;
  }, []);

  useEffect(() => {
    void (async () => {
      const s = await getSession();
      if (!s) return router.replace("/entrar");
      const c = await getMyClub(s, { fresh: true }).catch(() => getMyClub(s));
      if (!c) return router.replace("/clube/novo");
      setClub(c);
      // volta do Mercado Pago: as Fichas chegam quando o pagamento é confirmado
      const st = new URLSearchParams(window.location.search).get("pagamento");
      if (st) {
        setPaid(st);
        if (st === "ok") {
          const before = c.fichas ?? 0;
          for (let i = 0; i < 6; i++) {
            await new Promise((r) => setTimeout(r, 2500));
            const n = await reload();
            if ((n?.fichas ?? 0) > before) break;
          }
        }
      }
    })();
  }, [router, reload]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const cards = useMemo(() => (club?.squad ? clubCards(club.id, club.squad, club.xp, club.won) : []), [club]);
  // carta de amostra para mostrar os estilos: a de maior overall do elenco
  const sample = useMemo(() => cards.reduce<(typeof cards)[number] | null>((b, c) => (!b || c.overall > b.overall ? c : b), null), [cards]);

  if (!club) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--ink)] border-t-[var(--sun)]" aria-label="Carregando" />
      </div>
    );
  }

  const kit = decodeKit(club.kit);
  const crest = decodeCrest(club.crest);
  const fichas = club.fichas ?? 0;
  const look = parseLook(club.look);
  const styles = parseCardStyles(club.card_styles);
  const has = (id: number) => owns(club.cosmetics, id);

  async function buyPack(p: ShopPack) {
    setBusy(p.id);
    const r = await startCheckout(p.id);
    if ("url" in r) {
      window.location.assign(r.url);
      return;
    }
    setBusy(null);
    setToast(r.error === "indisponivel" ? "Pagamentos em breve! A loja ainda está sendo ligada ao Mercado Pago." : "Não deu para abrir o pagamento agora. Tente de novo.");
  }

  async function buyItem(c: Cosmetic) {
    if (c.price === null) return;
    if (fichas < c.price) return setToast(`Faltam ${fmt(c.price - fichas)} Fichas. Veja os pacotes!`);
    setBusy(`i${c.id}`);
    try {
      await buyCosmetic(c.id);
      setToast(`${c.name} é seu! Equipe em "Meu visual".`);
      await reload();
    } catch {
      setToast("Não deu para comprar agora. Tente de novo.");
    }
    setBusy(null);
  }

  async function equip(kind: "cor" | "selo" | "moldura", id: number) {
    const next = { ...look, [kind]: look[kind] === id ? 0 : id };
    setBusy(`e${id}`);
    try {
      await equipLook(next.cor, next.selo, next.moldura);
      await reload();
    } catch {
      setToast("Não deu para equipar agora.");
    }
    setBusy(null);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-3 sm:px-6">
          <Link href="/jogo" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[var(--ink)] bg-white/10 text-white" aria-label="Voltar">
            <Icon name="back" className="h-5 w-5" />
          </Link>
          <ArtImg name="icon-loja" eager className="h-10 w-10 object-contain" fallback={<FichaIcon className="h-9 w-9" />} />
          <div className="min-w-0 flex-1">
            <p className="t-heading truncate text-white">Loja</p>
            <p className="truncate text-xs font-bold text-white/60">Cartas Mito, Fichas e visual do clube</p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-xl border-[3px] border-[var(--ink)] bg-[#a78bfa] px-2.5 py-1 text-[var(--ink)]" aria-label={`${fichas} Fichas`}>
            <FichaIcon className="h-5 w-5" />
            <span className="t-num">{fmt(fichas)}</span>
          </span>
        </div>
        <div className="mx-auto grid max-w-5xl grid-cols-4 gap-1 px-3 pb-2 sm:px-6" role="tablist">
          {(
            [
              ["cartas", "Cartas"],
              ["pacotes", "Estilos"],
              ["itens", "Itens"],
              ["visual", "Meu visual"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`h-9 rounded-xl text-[0.8rem] font-extrabold sm:text-sm ${tab === id ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-white/10 text-white/80"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-3 pb-16 pt-4 sm:px-6">
        {paid && (
          <p role="status" className={`rounded-xl border-[3px] border-[var(--ink)] px-3 py-2 text-sm font-bold text-[var(--ink)] ${paid === "ok" ? "bg-[var(--grass)]" : paid === "pendente" ? "bg-[var(--sun)]" : "bg-[#ffe0e0]"}`}>
            {paid === "ok"
              ? "Pagamento recebido! As cartas, as Fichas e os itens aparecem em instantes."
              : paid === "pendente"
                ? "Pagamento em análise. Assim que for aprovado, as Fichas entram sozinhas."
                : "O pagamento não foi concluído. Nada foi cobrado."}
          </p>
        )}

        {tab === "cartas" && (
          <>
            <section className="relative overflow-hidden rounded-[22px] border-[3px] border-[var(--ink)] bg-[linear-gradient(140deg,#4a0f1c,#1b0a12)] p-4 text-white shadow-[0_5px_0_var(--ink)]">
              <div aria-hidden className="win-rays pointer-events-none absolute -right-24 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 opacity-30" />
              <p className="relative text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--sun)]">{CARD_COLLECTION.name}</p>
              <p className="t-display relative mt-1 text-3xl [text-shadow:0_3px_0_var(--ink)]">
                Cartas <span className="text-[#ff9d2e]">Mito</span>
              </p>
              <p className="relative mt-1 text-sm text-white/80">{CARD_COLLECTION.note}. Cada pacote mostra as cartas que vêm nele.</p>
            </section>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CARD_PACKS.map((p) => {
                const mitos = (p.cards ?? []).map((id) => exclusiveCard(id));
                const extras = p.items.map((i) => cosmetic(i)!);
                return (
                  <article key={p.id} className="relative flex flex-col items-center rounded-[22px] border-[3px] border-[var(--ink)] bg-[linear-gradient(170deg,#3a0d16,#1b1038)] p-4 text-center text-white shadow-[0_5px_0_var(--ink)]">
                    {p.tag && <span className="absolute -top-3 rounded-full border-2 border-[var(--ink)] bg-[var(--hot)] px-2.5 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-wider">{p.tag}</span>}
                    <p className="t-heading text-lg">{p.name}</p>
                    <div className="my-3 flex items-center justify-center">
                      {mitos.map((c, k) => (
                        <div key={c.key} className={mitos.length > 1 ? (k === 0 ? "z-10" : "-ml-14 scale-90 opacity-95") : ""} style={mitos.length > 1 ? { transform: `rotate(${(k - (mitos.length - 1) / 2) * 7}deg)` } : undefined}>
                          <GameCard card={c} kit={kit} tag={club.tag} size={mitos.length > 2 ? "xs" : "sm"} />
                        </div>
                      ))}
                    </div>
                    <ul className="w-full space-y-1.5 text-left text-sm">
                      <li className="flex items-center gap-2 rounded-lg bg-[#d7263d]/30 px-2 py-1.5 font-extrabold">
                        <Icon name="cards" className="h-5 w-5 text-[#ff9d2e]" />
                        {mitos.length === 1 ? `Carta Mito: ${mitos[0].name} (${mitos[0].overall})` : `${mitos.length} cartas Mito: ${mitos.map((m) => m.name.split(" ")[0]).join(", ")}`}
                      </li>
                      {!!p.coins && (
                        <li className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-bold">
                          <ArtImg name="icon-moeda" eager className="h-5 w-5 object-contain" fallback={<Icon name="star" className="h-5 w-5 text-[var(--sun)]" />} /> {fmt(p.coins)} moedas para o leilão
                        </li>
                      )}
                      <li className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-bold">
                        <FichaIcon className="h-5 w-5" /> {fmt(p.fichas)} Fichas
                      </li>
                      {extras.map((x) => (
                        <li key={x.id} className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-bold">
                          <Icon name="star" className="h-5 w-5 text-[var(--sun)]" /> Estilo de carta {x.name}
                        </li>
                      ))}
                    </ul>
                    <button type="button" disabled={busy !== null} onClick={() => void buyPack(p)} className="btn btn-green mt-3 w-full">
                      {busy === p.id ? "Abrindo..." : fmtBRL(p.price)}
                    </button>
                  </article>
                );
              })}
            </div>
            <p className="text-center text-xs font-bold text-white/60">
              Pagamento seguro pelo Mercado Pago (Pix ou cartão). As cartas entram no seu elenco assim que o pagamento é confirmado. Veja os{" "}
              <a href="/termos" className="underline">
                Termos de uso
              </a>
              .
            </p>
          </>
        )}

        {tab === "pacotes" && (
          <>
            <p className="text-sm text-white/75">
              Cada pacote traz <b className="text-white">Fichas</b> para gastar em itens e um <b className="text-white">estilo de carta exclusivo</b> para aplicar em qualquer carta do seu elenco.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHOP_PACKS.map((p) => {
                const styleId = p.items.find((i) => i >= 30)!;
                const extras = p.items.filter((i) => i < 30).map((i) => cosmetic(i)!);
                return (
                  <article key={p.id} className="relative flex flex-col items-center rounded-[22px] border-[3px] border-[var(--ink)] bg-[linear-gradient(170deg,#3b2a8f,#1b1038)] p-4 text-center text-white shadow-[0_5px_0_var(--ink)]">
                    {p.tag && <span className="absolute -top-3 rounded-full border-2 border-[var(--ink)] bg-[var(--hot)] px-2.5 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-wider">{p.tag}</span>}
                    <p className="t-heading text-lg">{p.name}</p>
                    {sample && (
                      <div className="my-3">
                        <GameCard card={sample} kit={kit} tag={club.tag} skin={styleId} size="sm" />
                      </div>
                    )}
                    <ul className="w-full space-y-1.5 text-left text-sm">
                      <li className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-extrabold">
                        <FichaIcon className="h-5 w-5" /> {fmt(p.fichas)} Fichas
                      </li>
                      <li className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-bold">
                        <Icon name="cards" className="h-5 w-5 text-[var(--sun)]" /> Estilo de carta {cosmetic(styleId)!.name}
                      </li>
                      {extras.map((x) => (
                        <li key={x.id} className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 font-bold">
                          {x.kind === "selo" ? <Selo id={x.id} className="h-5 w-5" /> : <Icon name="star" className="h-5 w-5 text-[var(--sun)]" />}
                          {x.kind === "cor" ? "Cor de nome" : x.kind === "selo" ? "Selo" : "Moldura de escudo"} {x.name} (exclusivo)
                        </li>
                      ))}
                    </ul>
                    {has(styleId) && <p className="mt-2 text-xs font-bold text-[var(--grass)]">Você já tem este estilo · as Fichas entram de novo</p>}
                    <button type="button" disabled={busy !== null} onClick={() => void buyPack(p)} className="btn btn-green mt-3 w-full">
                      {busy === p.id ? "Abrindo..." : fmtBRL(p.price)}
                    </button>
                  </article>
                );
              })}
            </div>
            <p className="text-center text-xs font-bold text-white/60">
              Pagamento seguro pelo Mercado Pago (Pix ou cartão). Estilos e itens visuais não mudam a força das cartas. Veja os{" "}
              <a href="/termos" className="underline">
                Termos de uso
              </a>
              .
            </p>
          </>
        )}

        {tab === "itens" && (
          <>
            {(["cor", "selo", "moldura"] as const).map((kind) => (
              <section key={kind}>
                <p className="t-heading mb-2 text-white">{kind === "cor" ? "Cor do nome" : kind === "selo" ? "Selo ao lado do nome" : "Moldura do escudo"}</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {COSMETICS.filter((c) => c.kind === kind).map((c) => {
                    const mine = has(c.id);
                    return (
                      <article key={c.id} className="flex flex-col items-center gap-2 rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-3 text-center text-white shadow-[0_4px_0_var(--ink)]">
                        <div className="flex h-14 w-full items-center justify-center">
                          {kind === "moldura" ? (
                            <FramedCrest crest={crest} tag={club.tag} moldura={c.id} className="h-14 w-14" />
                          ) : (
                            <span className="max-w-full font-extrabold">
                              <StyledName name={club.name} look={{ cor: kind === "cor" ? c.id : 0, selo: kind === "selo" ? c.id : 0, moldura: 0 }} />
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-extrabold leading-tight">{c.name}</p>
                        <p className="min-h-[2rem] text-[0.7rem] leading-tight text-white/60">{c.desc}</p>
                        {mine ? (
                          <span className="w-full rounded-lg bg-[var(--grass)] py-1.5 text-xs font-extrabold text-[var(--ink)]">É seu</span>
                        ) : c.price === null ? (
                          <span className="w-full rounded-lg bg-white/10 py-1.5 text-xs font-bold text-white/60">Só em pacote</span>
                        ) : (
                          <button type="button" disabled={busy !== null} onClick={() => void buyItem(c)} className="btn btn-sm w-full bg-[#a78bfa] text-[var(--ink)]">
                            <FichaIcon className="h-4 w-4" /> {busy === `i${c.id}` ? "..." : fmt(c.price)}
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        )}

        {tab === "visual" && (
          <>
            {/* como aparece no ranking */}
            <section className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_5px_0_var(--ink)]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-white/55">Assim você aparece no ranking</p>
              <div className="mt-2 flex items-center gap-3 rounded-xl bg-black/25 px-3 py-2.5">
                <FramedCrest crest={crest} tag={club.tag} moldura={look.moldura} className="h-11 w-10" />
                <span className="min-w-0 flex-1 text-lg font-extrabold">
                  <StyledName name={club.name} look={look} />
                </span>
              </div>
            </section>
            {(["cor", "selo", "moldura"] as const).map((kind) => {
              const mine = COSMETICS.filter((c) => c.kind === kind && has(c.id));
              return (
                <section key={kind}>
                  <p className="t-heading mb-2 text-white">{kind === "cor" ? "Cor do nome" : kind === "selo" ? "Selo" : "Moldura do escudo"}</p>
                  {mine.length === 0 ? (
                    <p className="text-sm text-white/60">
                      Nenhum ainda.{" "}
                      <button type="button" onClick={() => setTab("itens")} className="font-extrabold text-[var(--sun)] underline">
                        Ver itens
                      </button>
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {mine.map((c) => {
                        const on = look[kind] === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            disabled={busy !== null}
                            onClick={() => void equip(kind, c.id)}
                            className={`flex items-center gap-2 rounded-xl border-[3px] border-[var(--ink)] px-3 py-2 text-sm font-extrabold ${on ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-white/10 text-white"}`}
                          >
                            {kind === "selo" && <Selo id={c.id} className="h-5 w-5" />}
                            {c.name}
                            {on && <Icon name="check" className="h-4 w-4" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}

            <CardStyles cards={cards} kit={kit} tag={club.tag} owned={COSMETICS.filter((c) => c.kind === "estilo" && has(c.id))} styles={styles} onChanged={reload} onToast={setToast} goPacks={() => setTab("pacotes")} />
          </>
        )}
      </div>

      {toast && (
        <div role="status" className="anim-pop fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-3 text-center text-sm font-extrabold text-[var(--ink)] shadow-[0_5px_0_var(--ink)]">
          {toast}
        </div>
      )}
    </div>
  );
}

/** Aplicar os estilos comprados nas cartas do elenco. */
function CardStyles({
  cards,
  kit,
  tag,
  owned,
  styles,
  onChanged,
  onToast,
  goPacks,
}: {
  cards: ReturnType<typeof clubCards>;
  kit: ReturnType<typeof decodeKit>;
  tag: string;
  owned: Cosmetic[];
  styles: Map<number, number>;
  onChanged: () => Promise<unknown>;
  onToast: (s: string) => void;
  goPacks: () => void;
}) {
  const [sel, setSel] = useState<number | null>(owned[0]?.id ?? null);
  const [busy, setBusy] = useState<number | null>(null);
  const style = sel ?? owned[0]?.id ?? null;

  async function toggle(i: number) {
    if (style === null) return;
    setBusy(i);
    try {
      await setCardStyle(i, styles.get(i) === style ? 0 : style);
      await onChanged();
    } catch {
      onToast("Não deu para aplicar o estilo agora.");
    }
    setBusy(null);
  }

  return (
    <section className="rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-4 text-white shadow-[0_5px_0_var(--ink)]">
      <p className="t-heading">Estilos de carta</p>
      {owned.length === 0 ? (
        <p className="mt-1 text-sm text-white/70">
          Os estilos vêm nos pacotes da loja.{" "}
          <button type="button" onClick={goPacks} className="font-extrabold text-[var(--sun)] underline">
            Ver pacotes
          </button>
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-white/70">Escolha um estilo e toque nas cartas para aplicar ou tirar. Pode usar em quantas cartas quiser.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {owned.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSel(c.id)}
                className={`rounded-xl border-[3px] border-[var(--ink)] px-3 py-1.5 text-sm font-extrabold ${style === c.id ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-white/10"}`}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 justify-items-center gap-x-2 gap-y-3 sm:grid-cols-5 lg:grid-cols-7">
            {cards.map((c, i) => (
              <button key={c.key} type="button" disabled={busy !== null} onClick={() => void toggle(i)} className="relative transition-transform active:scale-95" aria-label={`${c.name}: ${styles.get(i) === style ? "tirar" : "aplicar"} estilo`}>
                <GameCard card={c} kit={kit} tag={tag} skin={styles.get(i) ?? 0} className="!text-[clamp(7px,2.2vw,10px)]" />
                {styles.get(i) === style && (
                  <span className="absolute -right-1 -top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-[var(--grass)] text-[var(--ink)]">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
