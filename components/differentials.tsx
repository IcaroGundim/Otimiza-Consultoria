import { SplitLines } from "./split-lines";

// Rodada 4 (pedido do sócio): quatro itens, a equipe amazônida primeiro.
// Título, abertura e itens ficam aqui em cima para trocar sem mexer no layout.
const TITLE = "Nenhum território cabe na própria média.";
const LEAD =
  "Quatro motivos que atravessam todos os trabalhos, do levantamento em campo à entrega.";

const differentials = [
  {
    title: "Feito por quem é da Amazônia",
    description:
      "Toda a equipe é amazônida: vive e pesquisa a região que estuda. Um trabalho na Amazônia pede gente qualificada daqui, que conhece o território antes de chegar a ele.",
  },
  {
    title: "Especialistas em cada etapa",
    description:
      "Amostra, campo, tratamento dos dados, análise e entrega têm, cada uma, uma equipe especializada. As etapas se cruzam, para que nenhuma informação se perca no caminho.",
  },
  {
    title: "Trabalho já entregue no Acre",
    description:
      "O Mapa de Potencialidades levantou dados primários em campo em 13 municípios e reuniu dados secundários dos 22 municípios do estado; a pesquisa Ambiente de Negócios do Acre ouviu 586 empresas em 12 municípios.",
  },
  {
    title: "Resultado que se confere e se defende",
    description:
      "Cada número vem com fonte, ano e recorte; nas pesquisas, também com plano amostral. Assim o resultado pode ser conferido e defendido diante de quem o questionar.",
  },
];

// Fios e recuos por posição: 2×2 no tablet, 4 colunas a partir de 1280 px.
// O breakpoint maior vem depois no CSS, então xl: sempre vence md:.
const COL = [
  "md:pr-8 md:border-r xl:pr-7 xl:border-r-0",
  "md:pl-8 xl:pl-7 xl:pr-7 xl:border-l",
  "md:pr-8 md:border-r xl:pl-7 xl:pr-7 xl:border-r-0 xl:border-l",
  "md:pl-8 xl:pl-7 xl:border-l",
];

export function Differentials() {
  return (
    <section
      id="diferenciais"
      data-theme="ink"
      className="relative z-10 overflow-x-clip bg-background text-foreground py-20 md:py-32"
    >
      <div className="container relative z-10">
        <p data-reveal data-halftone-hole className="section-index">
          <span>Diferenciais</span>
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <SplitLines
            text={TITLE}
            delay={90}
            className="font-display font-semibold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.03em] text-balance"
          />
          <p
            data-reveal
            data-halftone-hole="0.3"
            style={{ "--reveal-delay": "200ms" } as React.CSSProperties}
            className="font-mono text-sm sm:text-base text-foreground/75 max-w-[46ch] text-pretty"
          >
            {LEAD}
          </p>
        </div>

        {/* Quatro colunas de revista (duas no tablet), separadas por fio. Rodada 5: em tinta
            (o preto vira a maior parte da página) e sem os números 01–04, que só enchiam. */}
        <div className="mt-16 md:mt-24 grid border-t border-foreground md:grid-cols-2 xl:grid-cols-4">
          {differentials.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}
              className={`flex flex-col gap-5 border-b border-border py-8 md:py-10 xl:border-b-0 ${COL[index]}`}
            >
              <h3 className="font-display font-semibold text-2xl md:text-[28px] leading-[1.1] tracking-[-0.02em] text-balance">
                {item.title}
              </h3>
              <p data-halftone-hole="0.3" className="font-mono text-sm leading-[1.7] text-foreground/75 text-pretty">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
