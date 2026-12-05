import type { Metadata } from "next";
import { LogoMarkSvg } from "@/components/brand/LogoMarkSvg";

export const metadata: Metadata = { title: "Divulgação — Prancheta", robots: { index: false } };

/**
 * Artes das redes sociais, desenhadas com as fontes, cores e ilustrações do
 * jogo. Cada quadro tem o tamanho exato de exportação (data-art = nome do
 * arquivo); o script de exportação tira um print de cada um.
 */
const rays = "repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.22) 0deg 9deg, transparent 9deg 22deg)";
const dots = "radial-gradient(rgba(27,16,56,0.14) 1.6px, transparent 1.8px)";

function Chip({ children, tone = "paper" }: { children: React.ReactNode; tone?: "paper" | "green" | "sky" | "hot" }) {
  const bg = { paper: "#fff8eb", green: "#34c759", sky: "#3ec5ff", hot: "#ff4f8b" }[tone];
  return (
    <span className="inline-flex items-center rounded-full border-[4px] border-[var(--ink)] px-5 py-1.5 text-[22px] font-extrabold text-[var(--ink)] shadow-[0_5px_0_var(--ink)]" style={{ background: bg }}>
      {children}
    </span>
  );
}

export default function DivulgacaoLab() {
  return (
    <div className="flex flex-col items-start gap-16 bg-[#0d0a24] p-10">
      {/* ---------------- foto de perfil A: o logo ---------------- */}
      <section data-art="perfil-logo" className="relative h-[1000px] w-[1000px] shrink-0 overflow-hidden" style={{ background: "radial-gradient(circle at 50% 45%, #ffe27a 0%, #ffd23f 38%, #ffb11f 70%, #ff8a1a 100%)" }}>
        <div className="absolute inset-0" style={{ background: rays }} />
        <div className="absolute inset-0" style={{ backgroundImage: dots, backgroundSize: "26px 26px" }} />
        <div className="absolute left-1/2 top-[52%] h-[700px] w-[610px] -translate-x-1/2 -translate-y-1/2">
          <LogoMarkSvg />
        </div>
      </section>

      {/* ---------------- foto de perfil B: a mascote ---------------- */}
      <section data-art="perfil-mascote" className="relative h-[1000px] w-[1000px] shrink-0 overflow-hidden" style={{ background: "radial-gradient(circle at 50% 40%, #4a3bb0 0%, #2a1f7a 55%, #1b1038 100%)" }}>
        <div className="absolute inset-0" style={{ background: rays, opacity: 0.6 }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
        <img src="/art/mascote.webp" alt="" className="absolute left-[-130px] top-[-40px] h-[1500px] w-auto max-w-none" />
      </section>

      {/* ---------------- capa do X (1500 × 500) ---------------- */}
      <section data-art="capa-x" className="relative h-[500px] w-[1500px] shrink-0 overflow-hidden bg-[#1b1038]">
        {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
        <img src="/art/hero-stadium.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[70%_60%]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(27,16,56,0.96) 0%, rgba(27,16,56,0.9) 38%, rgba(27,16,56,0.45) 70%, rgba(27,16,56,0.15) 100%)" }} />
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.7px)", backgroundSize: "22px 22px" }} />

        {/* mascote apontando para o texto */}
        {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
        <img src="/art/mascote.webp" alt="" className="absolute bottom-[-150px] right-[40px] h-[640px] w-auto max-w-none" />

        {/* texto: centro-esquerda, longe do canto onde a foto de perfil cobre a capa */}
        <div className="absolute left-[300px] top-[84px] w-[860px]">
          <div className="flex items-center gap-5">
            <div className="h-[132px] w-[115px] shrink-0">
              <LogoMarkSvg />
            </div>
            <div className="leading-none">
              <p className="t-display text-[104px] text-[var(--sun)] [text-shadow:7px_7px_0_var(--ink)]">PRANCHETA</p>
              <p className="mt-2 text-[22px] font-extrabold uppercase tracking-[0.42em] text-[var(--sky)]">Futebol manager online</p>
            </div>
          </div>
          <p className="t-display mt-7 text-[46px] leading-[1.05] text-white [text-shadow:4px_4px_0_var(--ink)]">
            O manager clássico do PC,
            <br />
            agora <span className="text-[var(--grass)]">online</span> e <span className="text-[var(--sun)]">ao vivo</span>.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Chip tone="green">Grátis</Chip>
            <Chip>No navegador</Chip>
            <Chip tone="sky">Técnicos de verdade</Chip>
          </div>
        </div>
      </section>
    </div>
  );
}
