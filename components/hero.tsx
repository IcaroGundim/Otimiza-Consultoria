import { SplitLines } from "./split-lines";

/**
 * Topo editorial em tinta. O fundo de ondas (components/gl, canvas fixo da
 * página) aparece atrás da tela inteira, inclusive do texto: títulos limitam
 * os pontos por baixo a 0,5 e o parágrafo a 0,30 (`data-halftone-hole`).
 */
export function Hero() {
  return (
    <section
      id="inicio"
      data-theme="ink"
      className="relative z-10 flex min-h-svh flex-col overflow-x-clip bg-background"
    >
      {/* O padding de cima reserva a altura do menu fixo; my-auto centraliza no
          que sobra, sem invadir o menu em telas baixas (1366x768, 1280x720). */}
      <div className="container relative z-10 my-auto pt-32 pb-20 md:pt-40">
        <SplitLines
          as="h1"
          text="Economia regional,"
          em="município a município"
          className="font-display font-semibold text-[clamp(2.6rem,7.2vw,7.5rem)] leading-[0.98] tracking-[-0.035em] max-w-[11.5em] lg:max-w-[9.6em] text-balance"
        />
        {/* Rodada 4: sem convite de contato no topo (pedido do sócio). */}
        <div className="mt-10 md:mt-14 max-w-[560px]">
          <p
            data-reveal
            data-halftone-hole="0.3"
            style={{ "--reveal-delay": "260ms" } as React.CSSProperties}
            className="font-mono text-base sm:text-lg leading-relaxed text-foreground/85 text-pretty"
          >
            Estudos socioeconômicos, de mercado e de bioeconomia para governos
            e empresas. Unimos bases públicas, pesquisa de campo e ciência de
            dados para embasar cada decisão.
          </p>
        </div>
      </div>
    </section>
  );
}
