import { works } from "@/lib/content";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { SplitLines } from "./split-lines";


/**
 * Trabalhos em faixa horizontal presa (iventions): no desktop com movimento
 * liberado, a seção fica presa e a rolagem vertical passa os painéis de
 * lado; as imagens entram por recorte e andam em paralaxe dentro da moldura.
 * Toda a mecânica é CSS (globals.css, "Trabalhos"); sem ela — celular,
 * movimento reduzido, sem JS — é uma grade comum.
 *
 * O filtro por tipo da versão limpa saiu: com três trabalhos, a faixa já
 * mostra todos, e filtrar mudaria o comprimento da faixa no meio da rolagem.
 */
export function TrabalhosRealizados() {
  return (
    <section
      id="trabalhos"
      data-theme="ink"
      data-scroll="contain"
      className="gal relative z-10 overflow-x-clip bg-background py-20 md:py-28"
    >
      <div className="gal-sticky relative z-10">
        <div className="gal-track container grid gap-12 md:gap-16">
          <div data-halftone-hole className="gal-intro flex flex-col">
            <SplitLines
              text="Trabalhos realizados"
              delay={90}
              className="font-display font-semibold text-4xl sm:text-5xl md:text-6xl xl:text-7xl leading-[1.02] tracking-[-0.03em] text-balance"
            />
            {/* Sem reveal: na faixa presa este fio fica sempre nos 10% de baixo da tela, que o
                observer ignora, e nunca apareceria (rodada 5b). */}
            <p
              aria-hidden
              className="mt-8 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-muted"
            >
              <span className="h-px w-10 bg-border" />
              <ArrowRight aria-hidden size={14} className="max-lg:rotate-90" />
            </p>
          </div>

          {works.map((work, i) => {
            const external = /^https?:/.test(work.href) || work.href.endsWith(".pdf");
            return (
              <a
                key={work.type}
                href={work.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="gal-panel group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div
                  data-reveal="clip"
                  style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
                  className="gal-frame relative aspect-[16/10] overflow-hidden rounded-[2px] bg-ink"
                >
                  <Image
                    src={work.image.src}
                    alt={work.image.alt}
                    width={work.image.width}
                    height={work.image.height}
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="gal-img size-full object-contain transition-[filter] duration-500 group-hover:brightness-110"
                  />
                </div>

                <div data-halftone-hole className="grid gap-6 border-t border-border pt-6 mt-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                      {work.label}
                    </span>
                    <span className="font-display font-semibold text-2xl md:text-[28px] leading-[1.1] tracking-[-0.02em]">
                      {work.title}
                    </span>
                    <span className="font-mono text-sm leading-[1.65] text-foreground/75 max-w-[52ch]">
                      {work.description}
                    </span>
                  </div>
                  {/* Rodada 5: sem os números do card (13, 22, 586, 12...): eles já estão,
                      por pedido do sócio, no 3º diferencial. */}
                  <div className="flex flex-col justify-end lg:items-end">
                    <span className="inline-flex items-center gap-2 font-mono text-xs uppercase text-muted transition-colors duration-300 group-hover:text-primary">
                      {work.cta}
                      <ArrowUpRight
                        aria-hidden
                        size={14}
                        className="transition-transform duration-300 ease-(--ease-out-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* O fio: progresso da faixa. */}
        <div aria-hidden className="gal-progress hidden absolute inset-x-[6vw] bottom-7 h-px bg-border">
          <span className="block h-full origin-left bg-foreground/70" />
        </div>
      </div>
    </section>
  );
}
