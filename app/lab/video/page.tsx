import type { Metadata } from "next";
import { LogoMarkSvg } from "@/components/brand/LogoMarkSvg";

export const metadata: Metadata = { title: "Vídeo — Prancheta", robots: { index: false } };

/**
 * Cenas do vídeo curto (TikTok, 1080 × 1920). Cada cena é exportada em PNG e
 * o vídeo é montado com ffmpeg. Área segura do TikTok: nada importante nos
 * 160 px de cima e nos ~420 px de baixo (legenda); tudo fica centralizado e
 * estreito o bastante para não encostar nos botões da direita.
 * As telas do jogo (public/promo-video/, não vão para o git) entram inteiras.
 */
const SCENES: { shot: string; title: string; hi: string; sub: string }[] = [
  { shot: "escudo", title: "Crie seu", hi: "clube", sub: "nome, escudo e uniforme do seu jeito" },
  { shot: "escalacao", title: "Arme a", hi: "tática", sub: "formação, postura e quem entra em campo" },
  { shot: "partida", title: "Jogo ao vivo,", hi: "lance a lance", sub: "mexa no time durante a partida" },
  { shot: "leilao", title: "Leilão de", hi: "cartas", sub: "dispute craques com outros técnicos" },
  { shot: "pacote", title: "Abra pacotes e torça por um", hi: "Fenômeno", sub: "cartas exclusivas no nível máximo" },
  { shot: "liga", title: "Da Várzea à", hi: "Liga das Lendas", sub: "suba de divisão temporada a temporada" },
];

function Bg({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-[1920px] w-[1080px] shrink-0 overflow-hidden bg-[#1b1038]">
      {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
      <img src="/art/hero-stadium.webp" alt="" className="absolute bottom-0 left-0 h-[900px] w-full object-cover object-[70%_50%] opacity-60" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #1b1038 0%, #1b1038 40%, rgba(27,16,56,0.55) 75%, rgba(27,16,56,0.85) 100%)" }} />
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.2px)", backgroundSize: "30px 30px" }} />
      {children}
    </div>
  );
}

export default function VideoLab() {
  return (
    <div className="flex flex-wrap items-start gap-10 bg-black p-10">
      {/* 1. gancho */}
      <section data-scene="00-gancho">
        <Bg>
          <div className="absolute left-[90px] top-[200px] w-[900px] text-center">
            <p className="t-display text-[78px] leading-[1.05] text-white [text-shadow:6px_6px_0_var(--ink)]">
              Se você jogava
              <br />
              <span className="text-[var(--sun)]">Brasfoot</span> no PC...
            </p>
            <p className="mt-6 text-[40px] font-extrabold text-white/85">conheça o manager clássico, agora online</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
          <img src="/art/mascote.webp" alt="" className="absolute bottom-[300px] left-1/2 h-[1000px] w-auto max-w-none -translate-x-[45%]" />
        </Bg>
      </section>

      {SCENES.map((s, i) => (
        <section key={s.shot} data-scene={`${String(i + 1).padStart(2, "0")}-${s.shot}`}>
          <Bg>
            <div className="absolute left-[90px] top-[175px] w-[900px] text-center">
              <p className="t-display text-[70px] leading-[1.04] text-white [text-shadow:5px_5px_0_var(--ink)] [text-wrap:balance]">
                {s.title} <span className="text-[var(--sun)]">{s.hi}</span>
              </p>
              <p className="mt-4 text-[36px] font-extrabold text-white/80">{s.sub}</p>
            </div>
            {/* tela do celular, inteira (proporção 430 × 760) */}
            <div className="absolute left-1/2 top-[425px] -translate-x-1/2 rounded-[56px] border-[10px] border-[var(--ink)] bg-[var(--ink)] p-[10px] shadow-[0_0_0_7px_#ffd23f,0_24px_0_7px_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- arte estática para exportar */}
              <img src={`/promo-video/${s.shot}.png`} alt="" className="block h-[1000px] w-[566px] rounded-[40px]" />
            </div>
          </Bg>
        </section>
      ))}

      {/* final: chamada */}
      <section data-scene="99-final">
        <Bg>
          <div className="absolute left-[90px] top-[230px] flex w-[900px] flex-col items-center text-center">
            <div className="h-[300px] w-[262px]">
              <LogoMarkSvg />
            </div>
            <p className="t-display mt-6 text-[150px] leading-none text-[var(--sun)] [text-shadow:9px_9px_0_var(--ink)]">PRANCHETA</p>
            <p className="mt-4 text-[34px] font-extrabold uppercase tracking-[0.35em] text-[var(--sky)]">Futebol manager online</p>
            <p className="t-display mt-14 text-[66px] leading-[1.08] text-white [text-shadow:5px_5px_0_var(--ink)]">
              Grátis, <span className="text-[var(--grass)]">no navegador</span>
            </p>
            <span className="mt-10 inline-flex items-center rounded-full border-[6px] border-[var(--ink)] bg-[var(--sun)] px-12 py-4 text-[52px] font-extrabold text-[var(--ink)] shadow-[0_10px_0_var(--ink)]">
              Link no perfil
            </span>
          </div>
        </Bg>
      </section>
    </div>
  );
}
