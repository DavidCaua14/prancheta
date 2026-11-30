import { Logo } from "@/components/ui/Logo";
import { APP_VERSION } from "@/lib/version";
import { FaqList } from "@/components/legal/FaqList";
import { HOME_FAQ } from "@/lib/faq";


export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center sm:mb-14">
          <span className="tag">Dúvidas</span>
          <h2 className="t-display mt-4 text-3xl sm:text-5xl">
            Perguntas <span className="text-[var(--sun)]">frequentes</span>
          </h2>
        </header>
        <FaqList items={HOME_FAQ} />
        <p className="mt-8 text-center">
          <a href="/duvidas" className="btn btn-ghost">
            Ver todas as dúvidas
          </a>
        </p>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section id="comecar" className="scroll-mt-20 border-t-[3px] border-[var(--ink)] bg-[var(--grass-2)] px-4 py-16 sm:px-6 sm:py-24">
      <div className="panel halftone mx-auto flex max-w-3xl flex-col items-center px-5 py-10 text-center sm:px-10 sm:py-14">
        <Logo size="lg" className="text-left" />
        <h2 className="t-display mt-8 text-3xl text-[var(--ink)] [text-shadow:0.05em_0.05em_0_var(--sun)] sm:text-5xl">
          A bola já vai rolar
        </h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed opacity-80">
          Crie seu clube e entre na próxima rodada da Várzea. É grátis e leva menos de um minuto.
        </p>
        <a href="/entrar" className="btn btn-green btn-lg mt-8 w-full sm:w-auto">
          Criar meu clube
        </a>
        <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.15em] opacity-50">Entre com sua conta Google</p>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-[3px] border-[var(--ink)] bg-[var(--ink)] px-4 py-10 text-sm text-white/60 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <Logo />
        <nav aria-label="Rodapé" className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-bold">
          <a href="/duvidas" className="hover:text-white">Dúvidas</a>
          <a href="/termos" className="hover:text-white">Termos de uso</a>
          <a href="/privacidade" className="hover:text-white">Privacidade</a>
          <a href="/suporte" className="hover:text-white">Suporte</a>
        </nav>
        <p className="text-center md:text-right">
          © {process.env.NEXT_PUBLIC_BUILD_YEAR} Prancheta
          <span className="ml-2 font-mono text-xs opacity-60">v{APP_VERSION}</span>
        </p>
      </div>
    </footer>
  );
}
