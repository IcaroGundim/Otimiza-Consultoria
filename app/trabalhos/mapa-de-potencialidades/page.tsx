import { Footer } from "@/components/footer";
import { MapZoom } from "@/components/mapa-relatorio";
import { SplitLines } from "@/components/split-lines";
import { Button } from "@/components/ui/button";
import { MAP_EXCERPTS_PDF, MAP_PDF, works } from "@/lib/content";
import type { Metadata } from "next";
import { TrechosGaleria } from "./galeria";
import { EXCERPT_GROUPS, REPORT_PAGES } from "./trechos";

export const metadata: Metadata = {
  title: "Mapa de Potencialidades do Acre · Otimiza",
  description:
    "Mapa e trechos do relatório do Mapa de Potencialidades do Acre. Realização Sebrae e Fórum Empresarial do Acre, elaboração técnica da Otimiza.",
};

const CREDIT = "Realização Sebrae e Fórum Empresarial do Acre · elaboração técnica da Otimiza";
const REQUEST_HREF = "/#contato";

// Títulos de capítulo e página inicial, copiados do sumário do relatório
// (main.toc). A página impressa coincide com a página do PDF. Quando o
// capítulo tem trechos na galeria, o título leva até eles.
const PARTS = [
  {
    title: "Apresentação da Pesquisa",
    chapters: [
      { n: 1, title: "Apresentação da Pesquisa", page: 11 },
      { n: 2, title: "Método da Pesquisa", page: 17 },
    ],
  },
  {
    title: "Cadernos Setoriais e Síntese Integrada",
    chapters: [
      { n: 3, title: "A Cadeia Produtiva do Açaí", page: 23 },
      { n: 4, title: "A Cadeia Produtiva da Bacia Leiteira", page: 46 },
      { n: 5, title: "A Cadeia Produtiva do Cacau", page: 62 },
      { n: 6, title: "A Cadeia Produtiva do Café", page: 80 },
      { n: 7, title: "A Cadeia Produtiva da Castanha", page: 114 },
      { n: 8, title: "A Cadeia Produtiva da Mandioca", page: 135 },
      { n: 9, title: "O Setor Madeireiro", page: 157 },
      { n: 10, title: "A Indústria do Turismo", page: 177 },
      { n: 11, title: "Síntese Integrada das Potencialidades do Acre", page: 206 },
    ],
  },
];

const groups = EXCERPT_GROUPS.map((g) => ({
  ...g,
  id: g.chapter ? `trechos-cap-${g.chapter}` : "trechos-abertura",
  heading: g.chapter ? `Capítulo ${g.chapter} · ${g.title}` : g.title,
}));
const withExcerpts = new Set(EXCERPT_GROUPS.map((g) => g.chapter));

const map = works.find((w) => w.type === "mapa");

export default function MapaPage() {
  return (
    <>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <section data-theme="ink" className="relative z-10 overflow-x-clip bg-background pt-36 pb-16 md:pt-44 md:pb-24">
          <div className="container relative z-10">
            <p data-reveal data-halftone-hole className="section-index">
              <span>Trabalho</span>
              <span>Mapa</span>
            </p>
            <SplitLines
              as="h1"
              text="Mapa de Potencialidades do Acre"
              delay={90}
              className="mt-8 max-w-[14em] font-display font-semibold text-[clamp(2.4rem,6vw,5.5rem)] leading-[1] tracking-[-0.035em] text-balance"
            />
            <div
              data-reveal
              data-halftone-hole="0.3"
              style={{ "--reveal-delay": "220ms" } as React.CSSProperties}
              className="mt-8 flex max-w-[60ch] flex-col gap-4"
            >
              <p className="font-mono text-base leading-relaxed text-foreground/85 text-pretty">
                {map?.description}
              </p>
              <p className="font-mono text-xs tracking-[0.04em] text-[#A3A099]">{CREDIT}</p>
            </div>
            <div
              data-reveal
              style={{ "--reveal-delay": "320ms" } as React.CSSProperties}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
            >
              <Button asChild>
                <a href={MAP_PDF} download>
                  [Baixar só o mapa · PDF 1,3 MB]
                </a>
              </Button>
              <a
                href={MAP_EXCERPTS_PDF}
                download
                data-halftone-hole
                className="font-mono text-[13px] uppercase text-foreground/80 underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
              >
                [Baixar os trechos · PDF 9,2 MB]
              </a>
            </div>
          </div>
        </section>

        <section data-theme="paper" className="relative z-10 bg-background py-16 text-foreground md:py-24">
          <div className="container">
            <p data-reveal className="section-index">
              <span>O mapa</span>
            </p>
            <div data-reveal className="mt-8">
              <MapZoom />
            </div>
          </div>
        </section>

        <section data-theme="paper-light" className="relative z-10 bg-background py-16 text-foreground md:py-24">
          <div className="container grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
            <div>
              <p data-reveal className="section-index">
                <span>Sumário</span>
              </p>
              <SplitLines
                text="O relatório, capítulo a capítulo"
                delay={90}
                className="mt-8 font-display font-semibold text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-balance"
              />
              <p data-reveal className="mt-6 max-w-[40ch] font-mono text-sm leading-relaxed text-foreground/80 text-pretty">
                O relatório completo tem {REPORT_PAGES} páginas, 11 capítulos e oito cadeias e setores. Os
                capítulos com [trechos] levam à galeria abaixo.
              </p>
            </div>
            <div data-reveal className="flex flex-col gap-10">
              {PARTS.map((part) => (
                <div key={part.title}>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{part.title}</h3>
                  <ol className="mt-3 border-t border-foreground">
                    {part.chapters.map((c) => {
                      const has = withExcerpts.has(c.n);
                      const row = (
                        <>
                          <span className="font-display text-lg font-semibold leading-snug">
                            {c.title}
                            {has ? <span className="ml-2 align-middle font-mono text-[11px] uppercase tracking-[0.12em] text-muted">[trechos]</span> : null}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-muted">p. {c.page}</span>
                        </>
                      );
                      const cls =
                        "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 border-b border-border py-3.5";
                      return (
                        <li key={c.n}>
                          {has ? (
                            <a
                              href={`#trechos-cap-${c.n}`}
                              className={`${cls} transition-colors duration-150 hover:bg-[var(--surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
                            >
                              {row}
                            </a>
                          ) : (
                            <div className={cls}>{row}</div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section data-theme="paper" className="relative z-10 bg-background py-16 text-foreground md:py-24">
          <div className="container">
            <SplitLines
              text="Trechos do relatório"
              delay={90}
              className="font-display font-semibold text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-balance"
            />
            <p data-reveal className="mt-6 max-w-[60ch] font-mono text-sm leading-relaxed text-foreground/80 text-pretty">
              Mapas, gráficos, fotos de campo e relatos de entrevistas, perto de 10% das {REPORT_PAGES} páginas.
              Clique numa figura para ampliar.
            </p>
            <div className="mt-12">
              <TrechosGaleria groups={groups} />
            </div>

            <aside
              data-reveal
              aria-label="Acesso ao relatório completo"
              className="mt-16 border-t border-foreground pt-8 md:mt-24"
            >
              <p className="max-w-[60ch] font-display text-xl font-semibold leading-snug text-balance md:text-2xl">
                O relatório completo é de Sebrae e Fórum Empresarial do Acre. O acesso é sob autorização: solicite à Otimiza.
              </p>
              <p className="mt-4 max-w-[60ch] font-mono text-sm leading-relaxed text-foreground/80 text-pretty">
                A Otimiza consulta o Fórum Empresarial e responde ao seu pedido.
              </p>
              <a
                href={REQUEST_HREF}
                className="mt-6 inline-block font-mono text-[13px] uppercase text-foreground/80 underline underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                [Solicitar o relatório completo]
              </a>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
