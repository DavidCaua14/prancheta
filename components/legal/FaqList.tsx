import type { FaqItem } from "@/lib/faq";

/** Lista de perguntas que abrem e fecham (sem JavaScript: <details>). */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <details key={item.q} className="panel group overflow-hidden [box-shadow:0_4px_0_var(--ink)]">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-base font-extrabold sm:px-5 sm:text-lg [&::-webkit-details-marker]:hidden">
            {item.q}
            <span
              aria-hidden
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-[3px] border-[var(--ink)] bg-[var(--sun)] text-lg font-extrabold leading-none transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="border-t-2 border-dashed border-[var(--ink)]/15 px-4 pb-4 pt-3 leading-relaxed opacity-80 sm:px-5">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
