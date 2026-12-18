"use client";

import { SELECT_SERVICE_EVENT, services, works, type Service } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SplitLines } from "./split-lines";

/**
 * Rodada 4: as frentes viram um índice de relatório (fio, título, resumo),
 * não cards com tags. Rodada 5: sem numeral romano nem lista "Inclui"; o
 * resumo da linha dá lugar ao texto completo quando ela abre (um texto por vez). A linha aberta se desdobra no lugar, o ponto
 * vermelho da marca fecha o título dela, e o texto vem em dois tons: a
 * primeira oração em tinta, o resto em muted. Referências: glebich.com (fio +
 * rótulo + link; ponto vermelho no "atual") e gettakecontrol.app (texto em
 * dois tons). Sem convite de contato aqui: o único fica na seção Contato.
 */

// Primeira oração (até o primeiro ".", ":" ou ";") em destaque; o resto em muted.
function splitLead(text: string): [string, string] {
  const m = /^([\s\S]+?[.:;])\s+([\s\S]+)$/.exec(text);
  return m ? [m[1], m[2]] : [text, ""];
}

const enter = (delay: number) => ({ "--stagger": `${delay}ms` }) as React.CSSProperties;

export function Services() {
  const [open, setOpen] = useState<number | null>(0);

  // O dropdown do header e o menu mobile pedem uma frente específica.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const index = (event as CustomEvent<number>).detail;
      if (index >= 0 && index < services.length) setOpen(index);
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, []);

  return (
    <section
      id="servicos"
      data-theme="paper"
      className="relative z-10 bg-background text-foreground py-20 md:py-32"
    >
      <div className="container">
        <p data-reveal className="section-index">
          <span>Serviços</span>
        </p>
        <SplitLines
          text="Frentes de trabalho, do desenho da amostra à defesa dos resultados."
          delay={90}
          className="font-display font-semibold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.03em] max-w-[16em] text-balance mt-8"
        />

        <ol className="mt-14 md:mt-20 border-t border-foreground">
          {services.map((service, i) => (
            <ServiceRow
              key={service.id}
              service={service}
              index={i}
              isOpen={open === i}
              onToggle={() => setOpen((cur) => (cur === i ? null : i))}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

function ServiceRow({
  service,
  index,
  isOpen,
  onToggle,
}: {
  service: Service;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [lead, rest] = splitLead(service.description);
  const related = works.filter((w) => service.works?.includes(w.type));
  const headId = `servico-${service.id}`;
  const bodyId = `servico-${service.id}-corpo`;

  return (
    <li
      data-reveal
      style={{ "--reveal-delay": `${Math.min(index, 6) * 50}ms` } as React.CSSProperties}
      className="group/row relative border-b border-border"
    >
      {/* Fio em tinta que se desenha da esquerda ao passar o mouse ou abrir. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-foreground transition-transform duration-700 ease-(--ease-out-expo)",
          isOpen ? "scale-x-100" : "scale-x-0 group-hover/row:scale-x-100"
        )}
      />
      <h3>
        <button
          id={headId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={onToggle}
          className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_24px] items-baseline gap-x-3 py-6 text-left md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_28px] md:gap-x-6 md:py-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          <span
            className={cn(
              "font-display font-semibold text-[26px] leading-[1.05] tracking-[-0.03em] transition-[color,translate] duration-500 ease-(--ease-out-expo) sm:text-4xl lg:text-5xl",
              isOpen
                ? "text-foreground"
                : "text-foreground/60 group-hover/row:translate-x-2 group-hover/row:text-foreground"
            )}
          >
            {service.short}
            <span
              aria-hidden
              className={cn(
                "inline-block text-red transition-[opacity,scale] duration-500 ease-(--ease-out-expo)",
                isOpen ? "scale-100 opacity-100" : "scale-0 opacity-0"
              )}
            >
              .
            </span>
            {service.badge && (
              <span className="ml-3 inline-flex translate-y-[-0.35em] items-center gap-1.5 align-middle font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-foreground">
                <span aria-hidden className="size-1.5 rounded-full bg-red" />
                {service.badge}
              </span>
            )}
          </span>
          <span
            className={cn(
              "col-start-1 mt-2 font-mono text-xs leading-relaxed text-muted text-pretty md:col-start-2 md:mt-0 md:text-sm",
              isOpen && "hidden"
            )}
          >
            {service.summary}
          </span>
          {/* Mais/menos desenhado: a barra vertical gira e some ao abrir. */}
          <span
            aria-hidden
            className="relative col-start-2 row-start-1 size-4 self-center justify-self-end md:col-start-3 md:size-5"
          >
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-foreground" />
            <span
              className={cn(
                "absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-foreground transition-transform duration-500 ease-(--ease-out-expo)",
                isOpen ? "rotate-90 scale-y-0" : "rotate-0"
              )}
            />
          </span>
        </button>
      </h3>

      {/* grid-rows 0fr→1fr anima a altura sem medir; inert tira do Tab e do leitor quando fechada. */}
      <div
        id={bodyId}
        role="region"
        aria-labelledby={headId}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows] duration-[560ms] ease-(--ease-out-expo)",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          {isOpen && (
            <div className="grid gap-10 pb-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-x-6 md:pb-16">
              <div>
                <p
                  style={enter(60)}
                  className="otz-enter max-w-[40ch] font-display text-xl leading-[1.35] tracking-[-0.01em] text-pretty md:text-2xl"
                >
                  <span className="font-semibold text-foreground">{lead}</span>{" "}
                  {rest && <span className="text-muted">{rest}</span>}
                </p>
              </div>

              <div className="flex flex-col gap-8">
                {related.length > 0 && (
                  <div style={enter(200)} className="otz-enter flex flex-col gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                      {related.length > 1 ? "Ver trabalhos" : "Ver trabalho"}
                    </span>
                    {related.map((work) => (
                      <Link
                        key={work.type}
                        href={work.href}
                        {...(work.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group/link inline-flex w-fit items-center gap-1.5 font-display text-lg font-semibold tracking-[-0.01em] underline decoration-border underline-offset-[6px] transition-colors duration-200 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                      >
                        {work.title}
                        <ArrowUpRight
                          aria-hidden
                          size={16}
                          className="transition-transform duration-300 ease-(--ease-out-expo) group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                        />
                      </Link>
                    ))}
                  </div>
                )}

                {service.href && (
                  <Link
                    href={service.href}
                    style={enter(200)}
                    className="otz-enter group/link inline-flex w-fit items-center gap-1.5 font-display text-lg font-semibold tracking-[-0.01em] underline decoration-border underline-offset-[6px] transition-colors duration-200 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    Conhecer o {service.short}
                    <ArrowUpRight aria-hidden size={16} className="transition-transform duration-300 ease-(--ease-out-expo) group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
