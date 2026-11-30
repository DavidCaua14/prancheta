import type { ReactNode } from "react";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { SiteFooter } from "@/components/landing/Closing";

/** Página institucional (dúvidas, termos, privacidade, suporte): cabeçalho e rodapé do site. */
export function InfoPage({ kicker, title, intro, children }: { kicker: string; title: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-3xl">
          <header className="mb-8 text-center sm:mb-10">
            <span className="tag">{kicker}</span>
            <h1 className="t-display mt-4 text-3xl sm:text-5xl">{title}</h1>
            {intro && <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/75">{intro}</p>}
          </header>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/** Texto longo (termos e privacidade) num painel claro e fácil de ler. */
export function LegalText({ updated, children }: { updated: string; children: ReactNode }) {
  return (
    <article className="panel px-5 py-6 leading-relaxed sm:px-8 sm:py-8 [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:font-bold [&_a]:underline">
      {children}
      <p className="!mt-8 border-t-2 border-dashed border-[var(--ink)]/15 pt-4 text-sm opacity-60">Atualizado em {updated}.</p>
    </article>
  );
}

/** Título de seção do texto legal. */
export function LegalH({ children }: { children: ReactNode }) {
  return <h2 className="t-heading mb-1 mt-8 text-xl first:mt-0">{children}</h2>;
}
