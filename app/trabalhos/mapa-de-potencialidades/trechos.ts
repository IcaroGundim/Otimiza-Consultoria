// Trechos do relatório (main.pdf, 213 p.) mostrados no site: páginas inteiras
// (capa, ficha, sumário e aberturas) e recortes de figura (figura, legenda e
// fonte), mais quatro relatos de entrevista em texto. Exposição perto de 10%
// do relatório, medida em área de página por mapa_trechos_trabalho/build_rodada5.py,
// que gera as imagens (/public/mapa/trechos/<id>.webp, 1200 px; <id>-t.webp,
// 600 px), dimensoes.json e o PDF de trechos.
// A página impressa coincide com a do PDF. Páginas e figuras com erro de revisão
// ficaram de fora: ver mapa_trechos_trabalho/REVISAO_ERROS.md.

export interface Excerpt {
  /** Nome do arquivo: pNNN (página inteira) ou pNNN-r (recorte). */
  id: string;
  page: number;
  /** Legenda curta. Sem legenda nas aberturas de capítulo: o grupo já diz qual é. */
  caption?: string;
  source?: string;
  alt: string;
}

export interface Quote {
  page: number;
  /** Texto literal do relatório. */
  text: string;
  label: string;
}

export interface ExcerptGroup {
  /** Número do capítulo, ou null para a abertura do relatório. */
  chapter: number | null;
  title: string;
  items: Excerpt[];
  quotes?: Quote[];
}

const IBGE_1613 = "SIDRA/IBGE, Tabela 1613";
const IBGE_PEVS = "SIDRA/IBGE, Tabela 289 (PEVS)";
const CAMPO = "Pesquisa de campo";
const ENTREVISTAS = "Síntese das entrevistas";

const opening = (page: number, chapter: string, image: string): Excerpt => ({
  id: `p${String(page).padStart(3, "0")}`,
  page,
  alt: `Abertura do capítulo ${chapter}, com ${image}`,
});

export const EXCERPT_GROUPS: ExcerptGroup[] = [
  {
    chapter: null,
    title: "Abertura do relatório",
    items: [
      {
        id: "p001",
        page: 1,
        caption: "Capa",
        alt: "Capa do relatório Mapa de Potencialidades do Acre, 2026, com mosaico das cadeias estudadas e as marcas da Otimiza, do Sebrae e do Fórum Empresarial",
      },
      {
        id: "p003",
        page: 3,
        caption: "Sumário",
        alt: "Sumário do relatório: listas, Parte I e capítulos 1 a 4 com as seções e as páginas",
      },
    ],
  },
  {
    chapter: 1,
    title: "Apresentação da Pesquisa",
    items: [
      {
        id: "p014-r",
        page: 14,
        caption: "Municípios visitados na pesquisa de campo",
        source: "Pesquisa de campo; malha municipal do IBGE (2024)",
        alt: "Mapa 1.1: municípios do Acre visitados na pesquisa de campo, entre eles Mâncio Lima, Cruzeiro do Sul, Tarauacá, Feijó, Sena Madureira, Rio Branco, Xapuri, Brasiléia e Acrelândia",
      },
    ],
  },
  {
    chapter: 3,
    title: "A Cadeia Produtiva do Açaí",
    items: [
      opening(21, "3, A Cadeia Produtiva do Açaí", "cacho de açaí ao fundo"),
      {
        id: "p024-r",
        page: 24,
        caption: "Produção de açaí por origem, 2010–2024",
        source: "SIDRA/IBGE, PAM e PEVS",
        alt: "Gráfico 3.1: produção de açaí no Acre por origem, extrativismo e cultivo, de 2010 a 2024; o extrativismo domina a série",
      },
      {
        id: "p025-r",
        page: 25,
        caption: "Produção municipal de açaí, 2024",
        source: "SIDRA/IBGE, PAM e PEVS",
        alt: "Mapa 3.1: produção municipal de açaí no Acre em 2024, com Feijó à frente (1.600 t), seguido de Cruzeiro do Sul (358 t)",
      },
      {
        id: "p026-r",
        page: 26,
        caption: "Região Norte na produção brasileira de açaí, 2024",
        source: "SIDRA/IBGE, PEVS e PAM",
        alt: "Mapa 3.2: participação dos estados da Região Norte na produção brasileira de açaí em 2024: Pará 89,52%, Amazonas 7,23%, Acre 0,21%",
      },
    ],
    quotes: [
      {
        page: 29,
        text: "Uma carreta hoje saindo do Pará e indo a São Paulo custa R$16.000. Uma carreta do Acre saindo para São Paulo custa R$30.000, R$35.000.",
        label: "Entrevista de campo",
      },
    ],
  },
  {
    chapter: 4,
    title: "A Cadeia Produtiva da Bacia Leiteira",
    items: [
      opening(44, "4, A Cadeia Produtiva da Bacia Leiteira", "leite sendo despejado em tanque"),
      {
        id: "p052-r",
        page: 52,
        caption: "Produção de leite por microrregião, 2024",
        source: "Pesquisa da Pecuária Municipal, IBGE",
        alt: "Mapa da produção de leite por microrregião do Acre em 2024, em mil litros; o Baixo Acre lidera com 19.887 mil litros, cerca de 53% do estado",
      },
    ],
  },
  {
    chapter: 5,
    title: "A Cadeia Produtiva do Cacau",
    items: [
      opening(60, "5, A Cadeia Produtiva do Cacau", "frutos e amêndoas de cacau"),
      {
        id: "p069-r",
        page: 69,
        caption: "Municípios da Rota do Cacau",
        source: "Malha municipal do IBGE (2024); Agência Acre",
        alt: "Mapa 5.1: municípios do Acre incluídos na Rota do Cacau",
      },
    ],
  },
  {
    chapter: 6,
    title: "A Cadeia Produtiva do Café",
    items: [
      opening(78, "6, A Cadeia Produtiva do Café", "grãos de café torrados"),
      {
        id: "p081-r",
        page: 81,
        caption: "Brasil: produção de café por estado, 2024",
        source: IBGE_1613,
        alt: "Mapa 6.1: produção de café por unidade da federação em 2024; Minas Gerais 49,8% do Brasil, Espírito Santo 26,0%, São Paulo 9,9%, Bahia 6,5%, Rondônia 5,0%; o Acre produziu 3.079 t, 0,1%",
      },
      {
        id: "p082-r",
        page: 82,
        caption: "Brasil: produção de café por espécie",
        source: IBGE_1613,
        alt: "Gráfico 6.1: produção brasileira de café arábica e canéfora de 2012 a 2024, em toneladas",
      },
      {
        id: "p085-r",
        page: 85,
        caption: "Preços do robusta e dos demais cafés, abr. 2025–mar. 2026",
        source: "ICO",
        alt: "Gráfico 6.3: preços médios mensais do café robusta e dos demais grupos, em centavos de dólar por libra, de abril de 2025 a março de 2026; o robusta ficou abaixo dos demais em todos os meses",
      },
      {
        id: "p086-r",
        page: 86,
        caption: "Acre: quantidade produzida de café, 2020–2024",
        source: IBGE_1613,
        alt: "Gráfico 6.4: produção de café no Acre, de 2.141 t em 2020 a 3.079 t em 2024",
      },
      {
        id: "p093-r",
        page: 93,
        caption: "Área colhida e produção de café por município, 2024",
        source: "SIDRA/IBGE, Tabela 1613; IBGE, BC250",
        alt: "Mapa 6.3: área colhida e produção de café por município do Acre em 2024; Acrelândia lidera com 550 ha e 1.725 t, seguida de Mâncio Lima com 341 t",
      },
      {
        id: "p089-r",
        page: 89,
        caption: "Visita a áreas produtoras de café em Tarauacá",
        source: CAMPO,
        alt: "Figura 6.1: duas fotos de campo em Tarauacá, uma lavoura de café em encosta e a equipe com um produtor no cafezal",
      },
      {
        id: "p090-r",
        page: 90,
        caption: "Ramal rural em Tarauacá",
        source: CAMPO,
        alt: "Figura 6.2: ramal de terra enlameado em Tarauacá, com um homem caminhando ao lado de construções de madeira",
      },
      {
        id: "p103-r",
        page: 103,
        caption: "Coopercafé e visita técnica em Mâncio Lima",
        source: CAMPO,
        alt: "Figura 6.3: fachada do complexo industrial Café do Juruá e a equipe em visita técnica à Coopercafé, em Mâncio Lima",
      },
      {
        id: "p106-r",
        page: 106,
        caption: "Mapa mental da cadeia do café",
        source: ENTREVISTAS,
        alt: "Figura 6.4: mapa mental da cadeia produtiva do café no Acre, com atores, políticas, mercado, produção, problemas, críticas e oportunidades",
      },
    ],
    quotes: [
      {
        page: 92,
        text: "Alguns aqui estão fazendo no quintal, com tela. Estão secando o quintal com tela. Fazem por conta própria, né? Não tem um local adequado pra levar o maquinário específico pra fazer.",
        label: "Entrevista de campo",
      },
      {
        page: 102,
        text: "O potencial pra explorar, tem muito. Agora na realidade a gente tá bem abaixo.",
        label: "Entrevista em Feijó",
      },
    ],
  },
  {
    chapter: 7,
    title: "A Cadeia Produtiva da Castanha",
    items: [
      opening(112, "7, A Cadeia Produtiva da Castanha", "castanhas"),
      {
        id: "p116-r",
        page: 116,
        caption: "Produção de castanha no Acre, 2010–2024",
        source: "IBGE, SIDRA (PEVS)",
        alt: "Gráfico 7.1: castanha produzida no Acre de 2010 a 2024, em toneladas; pico de 14.088 t em 2012 e 9.947 t em 2024",
      },
      {
        id: "p117-r",
        page: 117,
        caption: "Região Norte na produção brasileira de castanha, 2024",
        source: IBGE_PEVS,
        alt: "Mapa 7.1: participação dos estados da Região Norte na produção brasileira de castanha em 2024; Amazonas, Acre e Pará somam 86,60%",
      },
      {
        id: "p123-r",
        page: 123,
        caption: "Produção municipal de castanha, 2024",
        source: IBGE_PEVS,
        alt: "Mapa 7.2: produção municipal de castanha no Acre em 2024, com Xapuri, Brasiléia e Rio Branco à frente",
      },
      {
        id: "p127-r",
        page: 127,
        caption: "Mapa mental da castanha",
        source: ENTREVISTAS,
        alt: "Figura 7.1: mapa mental da cadeia da castanha no Acre, síntese das entrevistas com os atores da cadeia",
      },
    ],
  },
  {
    chapter: 8,
    title: "A Cadeia Produtiva da Mandioca",
    items: [
      opening(133, "8, A Cadeia Produtiva da Mandioca", "raízes, farinhas e garrafas"),
      {
        id: "p152-r",
        page: 152,
        caption: "Mapa mental da cadeia da mandioca",
        source: ENTREVISTAS,
        alt: "Figura 8.4: mapa mental da cadeia da mandioca no Acre, com problemas estruturais, oportunidades, políticas propostas e críticas aos atores",
      },
    ],
  },
  {
    chapter: 9,
    title: "O Setor Madeireiro",
    items: [opening(155, "9, O Setor Madeireiro", "toras empilhadas")],
    quotes: [
      {
        page: 159,
        text: "Só de comparar Acre com Rondônia, a gente já perde 514 quilômetros de frete. Então, nós temos que diferenciar a madeira acriana das outras. O que a madeira acriana tem que as outras não têm? Para ter mercado.",
        label: "Entrevista de campo",
      },
    ],
  },
  {
    chapter: 10,
    title: "A Indústria do Turismo",
    items: [
      opening(175, "10, A Indústria do Turismo", "montagem de atrativos do Acre sobre imagem aérea de rio"),
      {
        id: "p196-r",
        page: 196,
        caption: "Mapa mental do turismo",
        source: ENTREVISTAS,
        alt: "Figura 10.1: mapa mental do turismo no Acre, síntese das entrevistas",
      },
    ],
  },
];

export const REPORT_PAGES = 213;
