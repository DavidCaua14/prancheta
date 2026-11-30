"use client";

/** Peças para montar a identidade do clube (criar e editar): abas, opções, cores e prévia. */
import type { ReactNode } from "react";
import { PALETTE, type Crest, type Kit } from "@/lib/club/identity";
import { CrestSvg } from "./CrestSvg";
import { KitSvg } from "./KitSvg";

/* ------------------------------------------------------------------ */
/* Peças de interface                                                  */
/* ------------------------------------------------------------------ */

export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="tab"
          aria-selected={value === o}
          onClick={() => onChange(o)}
          className={`min-h-9 flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-extrabold transition-colors ${
            value === o ? "bg-[var(--sun)] text-[var(--ink)]" : "text-white/80 hover:bg-white/10"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function OptionGrid({ children }: { children: ReactNode }) {
  return <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">{children}</div>;
}

export function Option({ selected, label, onClick, children }: { selected: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={`flex flex-col items-center gap-1 rounded-xl border-[3px] px-1 pb-1.5 pt-2 transition-colors ${
        selected ? "border-[var(--ink)] bg-[var(--sun)] shadow-[0_3px_0_var(--ink)]" : "border-[var(--ink)]/15 bg-white hover:border-[var(--ink)]/50"
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center">{children}</span>
      <span className="text-[0.68rem] font-extrabold uppercase leading-tight tracking-wide">{label}</span>
    </button>
  );
}

export function Swatches({ label, value, onChange, disabled }: { label: string; value: number; onChange: (i: number) => void; disabled?: number[] }) {
  return (
    <fieldset className="mt-4">
      <legend className="text-xs font-extrabold uppercase tracking-[0.12em] opacity-60">{label}</legend>
      <div className="mt-2 grid grid-cols-8 gap-1.5 sm:gap-2">
        {PALETTE.map((c, i) => (
          <button
            key={c.name}
            type="button"
            title={c.name}
            aria-label={`${label}: ${c.name}`}
            aria-pressed={value === i}
            onClick={() => onChange(i)}
            disabled={disabled?.includes(i)}
            className={`aspect-square rounded-lg border-[3px] transition-transform disabled:opacity-25 ${
              value === i ? "scale-110 border-[var(--ink)] shadow-[0_0_0_3px_var(--sun)]" : "border-[var(--ink)]/40 hover:scale-105"
            }`}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function Preview({ name, tag, crest, kit }: { name: string; tag: string; crest: Crest; kit: Kit }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-3 text-white md:flex-col md:gap-2 md:p-4 md:text-center">
      <CrestSvg crest={crest} tag={tag} className="h-24 w-[86px] shrink-0 md:h-36 md:w-32" title={`Escudo do ${name || "clube"}`} />
      <div className="min-w-0 flex-1 md:w-full">
        <p className="t-heading line-clamp-2 break-words text-lg leading-tight md:text-xl">{name.trim() || "Seu clube"}</p>
        <p className="mt-0.5 font-mono text-sm font-bold tracking-[0.2em] text-[var(--sun)]">{tag || "---"}</p>
      </div>
      <KitSvg kit={kit} number={10} className="h-16 w-16 shrink-0 md:mt-1 md:h-20 md:w-20" />
    </div>
  );
}
