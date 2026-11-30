"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArtImg } from "@/components/ui/ArtImg";
import { Icon } from "@/components/ui/Icon";
import type { Club } from "@/lib/club/api";
import { editClub } from "@/lib/club/edit";
import {
  CREST_PATTERNS,
  CREST_SHAPES,
  CREST_SYMBOLS,
  KIT_MODELS,
  NAME_MAX,
  decodeCrest,
  decodeKit,
  encodeCrest,
  encodeKit,
  normalizeName,
  randomCrest,
  sanitizeTag,
  validateName,
  validateTag,
  type Crest,
  type Kit,
} from "@/lib/club/identity";
import { CLUB_EDIT_COSTS } from "@/lib/economy";
import { CrestSvg } from "./CrestSvg";
import { Option, OptionGrid, Preview, Swatches, Tabs } from "./IdentityParts";
import { KitSvg } from "./KitSvg";

const fmt = (n: number) => n.toLocaleString("pt-BR");
type Section = "Nome" | "Escudo" | "Uniforme";

/**
 * Editar o clube (aba Meu clube): nome, sigla, escudo e uniforme. Cada coisa
 * que mudar custa moedas (CLUB_EDIT_COSTS); o total aparece antes de salvar e
 * o banco confere tudo de novo (edit_club).
 */
export function ClubEditor({ club, coins, onClose, onSaved }: { club: Club; coins: number; onClose: () => void; onSaved: (msg: string) => void }) {
  const [section, setSection] = useState<Section>("Nome");
  const [name, setName] = useState(club.name);
  const [tag, setTag] = useState(club.tag);
  const [crest, setCrest] = useState<Crest>(() => decodeCrest(club.crest));
  const [kit, setKit] = useState<Kit>(() => decodeKit(club.kit));
  const [crestTab, setCrestTab] = useState<"Formato" | "Padrão" | "Símbolo" | "Cores">("Formato");
  const [kitTab, setKitTab] = useState<"Modelo" | "Cores">("Modelo");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  const crestCode = encodeCrest(crest);
  const kitCode = encodeKit(kit);
  const changed = useMemo(
    () => ({
      name: name.trim() !== club.name,
      tag: tag !== club.tag,
      crest: crestCode !== club.crest,
      kit: kitCode !== club.kit,
    }),
    [name, tag, crestCode, kitCode, club],
  );
  const items = (Object.keys(changed) as (keyof typeof changed)[]).filter((k) => changed[k]);
  const total = items.reduce((s, k) => s + CLUB_EDIT_COSTS[k], 0);
  const LABEL = { name: "Nome", tag: "Sigla", crest: "Escudo", kit: "Uniforme" } as const;

  async function save() {
    setError(null);
    if (changed.name || changed.tag) {
      const err = validateName(name) ?? validateTag(tag);
      if (err) {
        setSection("Nome");
        return setError(err);
      }
    }
    if (total > coins) return setError(`Faltam ${fmt(total - coins)} moedas para essas mudanças.`);
    setBusy(true);
    const r = await editClub({
      name: changed.name ? name.trim() : undefined,
      tag: changed.tag ? tag : undefined,
      crest: changed.crest ? crestCode : undefined,
      kit: changed.kit ? kitCode : undefined,
    });
    setBusy(false);
    if (r.ok) return onSaved(r.cost ? `Clube atualizado! −${fmt(r.cost)} moedas.` : "Nada mudou.");
    if (r.reason === "name_taken") {
      setSection("Nome");
      return setError("Já existe um clube com esse nome. Que tal outro?");
    }
    setError(r.reason === "coins" ? "Moedas insuficientes para essas mudanças." : r.reason === "invalid" ? "Algum dado ficou inválido. Confira o nome e a sigla." : "Não deu para salvar agora. Tente de novo.");
  }

  const price = (k: keyof typeof CLUB_EDIT_COSTS) => (
    <span className={`t-num rounded-md px-1.5 py-0.5 text-[0.7rem] ${changed[k] ? "bg-[var(--sun)] text-[var(--ink)]" : "bg-[var(--ink)]/10 text-[var(--ink)]/70"}`}>{fmt(CLUB_EDIT_COSTS[k])}</span>
  );

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[rgba(27,16,56,0.75)] sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Editar clube"
        onClick={(e) => e.stopPropagation()}
        className="anim-pop flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_6px_0_var(--ink)] sm:rounded-[24px]"
      >
        <header className="flex items-center gap-3 border-b-[3px] border-[var(--ink)] bg-[var(--night-2)] px-4 py-3 text-white">
          <p className="t-heading flex-1 text-lg">Editar clube</p>
          <span className="flex items-center gap-1 rounded-lg bg-black/25 px-2 py-1 text-sm">
            <ArtImg name="icon-moeda" className="h-5 w-5 object-contain" fallback={null} />
            <span className="t-num">{fmt(coins)}</span>
          </span>
          <button type="button" onClick={onClose} aria-label="Fechar" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </header>

        <div className="no-scrollbar flex-1 overflow-y-auto p-4 sm:p-5">
          <Preview name={name} tag={tag} crest={crest} kit={kit} />
          <div className="mt-4">
            <Tabs value={section} options={["Nome", "Escudo", "Uniforme"] as const} onChange={setSection} />
          </div>

          {section === "Nome" && (
            <div className="mt-4">
              <label className="block">
                <span className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.12em] opacity-70">
                  Nome do clube {price("name")}
                </span>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(normalizeName(e.target.value).slice(0, NAME_MAX));
                    setError(null);
                  }}
                  maxLength={NAME_MAX}
                  autoComplete="off"
                  className="mt-1.5 h-12 w-full rounded-xl border-[3px] border-[var(--ink)] bg-white px-4 text-lg font-bold outline-none focus:shadow-[0_0_0_3px_var(--sky)]"
                />
              </label>
              <label className="mt-4 block">
                <span className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.12em] opacity-70">
                  Sigla (placar) {price("tag")}
                </span>
                <input
                  value={tag}
                  onChange={(e) => {
                    setTag(sanitizeTag(e.target.value));
                    setError(null);
                  }}
                  maxLength={3}
                  autoComplete="off"
                  className="mt-1.5 h-12 w-32 rounded-xl border-[3px] border-[var(--ink)] bg-white px-4 text-center font-mono text-lg font-bold uppercase tracking-[0.3em] outline-none focus:shadow-[0_0_0_3px_var(--sky)]"
                />
              </label>
              <p className="mt-3 text-xs opacity-60">O nome novo aparece na tabela, nos jogos, no leilão e no ranking.</p>
            </div>
          )}

          {section === "Escudo" && (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] opacity-70">Escudo {price("crest")}</span>
                <span className="flex gap-2">
                  {changed.crest && (
                    <button type="button" onClick={() => setCrest(decodeCrest(club.crest))} className="btn btn-paper btn-sm">
                      Desfazer
                    </button>
                  )}
                  <button type="button" onClick={() => setCrest(randomCrest())} className="btn btn-paper btn-sm" aria-label="Sortear escudo">
                    <Icon name="dice" className="h-4 w-4" /> Sortear
                  </button>
                </span>
              </div>
              <div className="mt-3">
                <Tabs value={crestTab} options={["Formato", "Padrão", "Símbolo", "Cores"] as const} onChange={setCrestTab} />
              </div>
              {crestTab === "Formato" && (
                <OptionGrid>
                  {CREST_SHAPES.map((label, i) => (
                    <Option key={label} label={label} selected={crest.shape === i} onClick={() => setCrest({ ...crest, shape: i })}>
                      <CrestSvg crest={{ ...crest, shape: i }} tag={tag} className="h-12 w-11" />
                    </Option>
                  ))}
                </OptionGrid>
              )}
              {crestTab === "Padrão" && (
                <OptionGrid>
                  {CREST_PATTERNS.map((label, i) => (
                    <Option key={label} label={label} selected={crest.pattern === i} onClick={() => setCrest({ ...crest, pattern: i })}>
                      <CrestSvg crest={{ ...crest, pattern: i, symbol: 11 }} className="h-12 w-11" />
                    </Option>
                  ))}
                </OptionGrid>
              )}
              {crestTab === "Símbolo" && (
                <OptionGrid>
                  {CREST_SYMBOLS.map((label, i) => (
                    <Option key={label} label={label} selected={crest.symbol === i} onClick={() => setCrest({ ...crest, symbol: i })}>
                      <CrestSvg crest={{ ...crest, symbol: i }} tag={tag} className="h-12 w-11" />
                    </Option>
                  ))}
                </OptionGrid>
              )}
              {crestTab === "Cores" && (
                <div>
                  <Swatches label="Cor principal" value={crest.c1} onChange={(i) => setCrest({ ...crest, c1: i })} />
                  <Swatches label="Cor do padrão" value={crest.c2} onChange={(i) => setCrest({ ...crest, c2: i })} />
                  <Swatches label="Cor do símbolo" value={crest.c3} onChange={(i) => setCrest({ ...crest, c3: i })} />
                </div>
              )}
            </div>
          )}

          {section === "Uniforme" && (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] opacity-70">Uniforme {price("kit")}</span>
                {changed.kit && (
                  <button type="button" onClick={() => setKit(decodeKit(club.kit))} className="btn btn-paper btn-sm">
                    Desfazer
                  </button>
                )}
              </div>
              <div className="mt-3">
                <Tabs value={kitTab} options={["Modelo", "Cores"] as const} onChange={setKitTab} />
              </div>
              {kitTab === "Modelo" && (
                <OptionGrid>
                  {KIT_MODELS.map((label, i) => (
                    <Option key={label} label={label} selected={kit.model === i} onClick={() => setKit({ ...kit, model: i })}>
                      <KitSvg kit={{ ...kit, model: i }} className="h-12 w-12" />
                    </Option>
                  ))}
                </OptionGrid>
              )}
              {kitTab === "Cores" && (
                <div>
                  <Swatches label="Cor da camisa" value={kit.c1} onChange={(i) => setKit({ ...kit, c1: i })} />
                  <Swatches label="Cor do detalhe" value={kit.c2} onChange={(i) => setKit({ ...kit, c2: i })} />
                  <Swatches label="Gola e punhos" value={kit.c3} onChange={(i) => setKit({ ...kit, c3: i })} />
                </div>
              )}
            </div>
          )}
        </div>

        <footer className="border-t-[3px] border-[var(--ink)] bg-[var(--cream)] px-4 pb-[calc(0.9rem+env(safe-area-inset-bottom))] pt-3">
          {error && (
            <p role="alert" className="mb-2 rounded-xl border-[3px] border-[var(--ink)] bg-[#ffe0e0] px-3 py-2 text-sm font-bold">
              {error}
            </p>
          )}
          <p className="mb-2 min-h-5 text-xs font-bold opacity-75">
            {items.length ? items.map((k) => `${LABEL[k]} ${fmt(CLUB_EDIT_COSTS[k])}`).join(" + ") : "Mude o que quiser: só paga o que mudar."}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn btn-paper flex-1">
              Cancelar
            </button>
            <button type="button" disabled={!items.length || busy || total > coins} onClick={() => void save()} className="btn btn-green flex-[2] disabled:opacity-50">
              {busy ? "Salvando..." : items.length ? (total > coins ? `Faltam ${fmt(total - coins)}` : `Salvar · ${fmt(total)} moedas`) : "Nada mudou"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
