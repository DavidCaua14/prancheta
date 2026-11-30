import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/legal/CopyEmail";
import { InfoPage } from "@/components/legal/InfoPage";
import { Icon } from "@/components/ui/Icon";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Suporte — Prancheta", description: "Fale com o suporte do Prancheta." };

export default function SuportePage() {
  const subject = encodeURIComponent("Suporte Prancheta");
  return (
    <InfoPage kicker="Suporte" title={<>Fale com a <span className="text-[var(--sun)]">gente</span></>} intro="Dúvida, erro no jogo ou pedido sobre a sua conta: o atendimento é por e-mail.">
      <section className="panel flex flex-col items-center px-5 py-8 text-center sm:px-10">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-[var(--ink)] bg-[var(--sky)] shadow-[0_4px_0_var(--ink)]">
          <Icon name="mail" className="h-8 w-8" />
        </span>
        <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.15em] opacity-60">E-mail do suporte</p>
        <a href={`mailto:${SUPPORT_EMAIL}?subject=${subject}`} className="mt-1 whitespace-nowrap text-[clamp(1rem,4.6vw,1.6rem)] font-extrabold text-[var(--ink)] underline decoration-[var(--sun)] decoration-4 underline-offset-4">
          {SUPPORT_EMAIL}
        </a>
        <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${subject}`} className="btn btn-green">
            <Icon name="mail" className="h-5 w-5" /> Escrever e-mail
          </a>
          <CopyEmail email={SUPPORT_EMAIL} />
        </div>
      </section>

      <section className="mt-6 rounded-[20px] border-[3px] border-[var(--ink)] bg-[var(--night-2)] p-5 text-white shadow-[0_5px_0_var(--ink)] sm:p-6">
        <h2 className="t-heading text-lg">Para a gente ajudar mais rápido, conte:</h2>
        <ul className="mt-3 grid gap-2 text-white/85">
          {[
            "O nome e a sigla do seu clube",
            "O que aconteceu e em qual tela",
            "Um print da tela, se puder",
            "O aparelho e o navegador (ex.: Android, Chrome)",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-[var(--grass)]" />
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-white/65">
          Pedidos sobre a conta (como excluir seus dados) devem vir do mesmo e-mail da conta Google usada no jogo, para confirmarmos que é você.
        </p>
      </section>

      <p className="mt-8 text-center text-white/75">
        Muitas respostas já estão nas{" "}
        <Link href="/duvidas" className="font-extrabold text-[var(--sun)] underline">
          perguntas frequentes
        </Link>
        .
      </p>
    </InfoPage>
  );
}
