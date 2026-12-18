// Conteúdo compartilhado entre header, menu mobile, seções e formulário: as
// frentes e os trabalhos aparecem em vários lugares e precisam dizer a mesma
// coisa em todos.

export interface Service {
  /** Identificador estável, usado em ?frente= para pré-selecionar o formulário. */
  id: string;
  title: string;
  /** Nome curto, para menus e para o seletor do formulário. */
  short: string;
  /** Uma linha, para o dropdown do header. */
  summary: string;
  description: string;
  /** Trabalhos publicados desta frente: só com eles aparece "[Ver trabalhos]". */
  works?: WorkType[];
  /** Selo e página própria (frente ainda não lançada). */
  badge?: string;
  href?: string;
}

export const services: Service[] = [
  {
    id: "pesquisas",
    title: "Pesquisas de opinião, eleitorais, socioeconômicas e setoriais",
    short: "Pesquisas",
    summary:
      "Opinião pública, eleitoral, socioeconômica e setorial, do plano amostral ao relatório.",
    description:
      "Pesquisas de opinião pública, eleitorais, socioeconômicas e setoriais. Em cada pesquisa: plano amostral, questionário, campo e tratamento dos dados.",
    works: ["pesquisa"],
  },
  {
    id: "economia-regional",
    title: "Economia regional e cadeias produtivas",
    short: "Economia regional",
    summary:
      "Potencialidades municipais, cadeias produtivas, logística e comércio exterior.",
    description:
      "Estudos de potencialidades municipais, de cadeias produtivas, inclusive as da bioeconomia, de logística e de comércio exterior, para orientar investimento e política pública.",
    works: ["mapa"],
  },
  {
    id: "estudos-de-mercado",
    title: "Estudos de mercado e ambiente de negócios",
    short: "Estudos de mercado",
    summary:
      "Para empresários: diagnóstico, estudo de mercado e viabilidade econômica.",
    description:
      "Para o empresário que vai abrir, ampliar ou investir: diagnóstico empresarial, estudo de mercado e análise de viabilidade econômica.",
  },
  {
    id: "projetos-e-incentivos",
    title: "Elaboração de projetos e acesso a incentivos",
    short: "Projetos e incentivos",
    summary:
      "Projetos para empresas e terceiro setor; enquadramento em incentivos estaduais.",
    description:
      "Elaboração de projetos para empresas e para o terceiro setor. Enquadramento da empresa em incentivos e programas econômicos do Estado do Acre.",
  },
  {
    id: "boletins",
    title: "Boletins e monitoramento",
    short: "Boletins",
    summary: "Boletins setoriais para sindicatos, associações e empresas.",
    description:
      "Boletins setoriais e regionais para sindicatos, associações e empresas, com séries atualizadas e a leitura pronta para quem decide.",
  },
  {
    id: "dados-paineis-mapas",
    title: "Dados, painéis e mapas",
    short: "Dados, painéis e mapas",
    summary:
      "Bases públicas, modelos preditivos, cartografia e painéis interativos.",
    description:
      "Bases públicas dispersas, como IBGE, RAIS e Datasus, viram indicadores comparáveis, modelos preditivos, mapas temáticos e painéis interativos.",
    works: ["dashboard", "mapa"],
  },
  {
    id: "capacitacao",
    title: "Capacitação e Treinamento em Análise de Dados",
    short: "Capacitação em Dados",
    summary:
      "R com PNAD e bases públicas, dados da própria organização, Excel, SQL e visualização.",
    description:
      "Oficinas para equipes técnicas e gestores: leitura de indicadores, R com a PNAD e outras bases públicas, análise dos dados da própria organização, Excel, SQL e visualização.",
  },
  {
    id: "sistema-otimiza",
    title: "Sistema Otimiza",
    short: "Sistema Otimiza",
    summary:
      "Clientes, finanças e fidelização num só sistema.",
    description:
      "Clientes, finanças e fidelização da sua empresa num só sistema. A Otimiza monta e mantém o sistema, e um economista acompanha os números.",
    badge: "Em construção",
    href: "/sistema-otimiza",
  },
];

export const MAP_PDF = "/mapa-potencialidades-acre.pdf";
export const MAP_EXCERPTS_PDF = "/mapa/mapa-de-potencialidades-trechos.pdf";
export const MAP_PAGE = "/trabalhos/mapa-de-potencialidades";

export type WorkType = "mapa" | "dashboard" | "pesquisa";

export interface Work {
  type: WorkType;
  label: string;
  /** Rótulo curto, para o dropdown do header. */
  shortLabel: string;
  title: string;
  description: string;
  /** Rodada 5: não aparece mais no card (os números ficaram no 3º diferencial). Guardado para o sócio decidir. */
  meta: string;
  cta: string;
  href: string;
  /** Print do trabalho mostrado no topo do card. */
  image: { src: string; alt: string; width: number; height: number };
}

export const works: Work[] = [
  {
    type: "mapa",
    label: "Mapa · Sebrae e Fórum Empresarial",
    shortLabel: "Mapa",
    title: "Mapa de Potencialidades do Acre",
    description:
      "Produção agropecuária e extrativa dos 22 municípios cruzada com a malha rodoviária e hidroviária.",
    meta: "13 municípios em campo · 22 com dados secundários · 05 regionais",
    cta: "[Ver mapa e trechos do relatório]",
    href: MAP_PAGE,
    image: {
      src: "/mapa-potencialidades-acre-1200.webp",
      alt: "Mapa de Potencialidades do Acre: as cinco regionais com as cadeias produtivas de cada município",
      width: 1200,
      height: 849,
    },
  },
  {
    type: "dashboard",
    label: "Dashboard interativo",
    shortLabel: "Dashboard interativo",
    title: "Painel Municipal Integrado",
    description:
      "Indicadores econômicos do Mapa de Potencialidades do Acre, por município, em um painel navegável.",
    meta: "forumdoacre.vercel.app",
    cta: "[Abrir dashboard]",
    href: "https://forumdoacre.vercel.app/",
    image: {
      src: "/trabalhos/painel-municipal-integrado-1200.webp",
      alt: "Tela do Painel Municipal Integrado: mapa dos municípios do Acre colorido pelo IFDM, com os indicadores de Rio Branco ao lado",
      width: 1200,
      height: 750,
    },
  },
  {
    type: "pesquisa",
    label: "Pesquisa 2026",
    shortLabel: "Pesquisa 2026",
    title: "Ambiente de Negócios do Acre",
    description:
      "Diagnóstico e percepções empresariais, com o Índice de Ambiente de Negócios (IAN).",
    meta: "586 empresas · 12 municípios · IAN em 7 dimensões",
    cta: "[Abrir pesquisa]",
    href: "https://forumdoacre.org.br/artigos/ee-2026-05-ambiente-de-negocios-do-acre-2026-diagnostico-e-percepcoes-empresariais",
    image: {
      src: "/trabalhos/ambiente-de-negocios-2026-1200.webp",
      alt: "Página da pesquisa Ambiente de Negócios do Acre 2026 no site do Fórum Empresarial: capa da publicação, título, resumo e botão para baixar o PDF",
      width: 1200,
      height: 750,
    },
  },
];

/**
 * Pede à seção de serviços que abra uma frente. O header e o menu mobile
 * disparam isto antes de rolar até #servicos.
 */
export const SELECT_SERVICE_EVENT = "otimiza:select-service";

export function selectService(index: number) {
  window.dispatchEvent(
    new CustomEvent<number>(SELECT_SERVICE_EVENT, { detail: index })
  );
}

/**
 * Pede ao formulário de contato que já venha com a frente escolhida. Hoje só
 * entra por ?frente=<id> na URL (rodada 4 tirou os convites espalhados).
 */
export const PREFILL_CONTACT_EVENT = "otimiza:prefill-contact";

export function prefillContact(index: number) {
  window.dispatchEvent(
    new CustomEvent<number>(PREFILL_CONTACT_EVENT, { detail: index })
  );
}
