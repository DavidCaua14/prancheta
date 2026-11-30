import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/legal/FaqList";
import { InfoPage } from "@/components/legal/InfoPage";
import { FAQ_GROUPS } from "@/lib/faq";

export const metadata: Metadata = { title: "Dúvidas — Prancheta", description: "Perguntas frequentes sobre o Prancheta, o manager de futebol online grátis." };

export default function DuvidasPage() {
  return (
    <InfoPage kicker="Dúvidas" title={<>Perguntas <span className="text-[var(--sun)]">frequentes</span></>} intro="Tudo sobre partidas, cartas, leilão, pacotes, ranking e sua conta.">
      <div className="grid gap-10">
        {FAQ_GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="t-heading mb-3 text-xl text-white sm:text-2xl">{g.title}</h2>
            <FaqList items={g.items} />
          </section>
        ))}
      </div>
      <p className="mt-10 text-center text-white/75">
        Não achou o que procurava?{" "}
        <Link href="/suporte" className="font-extrabold text-[var(--sun)] underline">
          Fale com o suporte
        </Link>
        .
      </p>
    </InfoPage>
  );
}
