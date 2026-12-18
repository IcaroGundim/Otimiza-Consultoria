// Questionário "Sistema Otimiza": opções, validação por etapa e o e-mail.
// O mesmo schema valida no navegador (etapa a etapa) e na rota
// app/api/sistema-interesse. Sem alias "@/" para o teste rodar no Node.
import { z } from "zod";

export const PORTES = [
  "Só o dono (MEI ou autônomo)",
  "2 a 9 pessoas",
  "10 a 49 pessoas",
  "50 a 99 pessoas",
  "100 pessoas ou mais",
] as const;

export const NECESSIDADES = [
  "Clientes: cadastro e histórico",
  "Finanças",
  "Fidelização e relacionamento",
  "Agenda",
  "Estoque",
  "Relatórios",
  "Outro",
] as const;

export const CONTROLES = [
  "Papel ou caderno",
  "Planilha",
  "Um sistema",
  "Ainda não controlo",
] as const;

export const DADOS = [
  "Planilhas (Excel, Google Planilhas)",
  "Sistema próprio ou contratado",
  "Notas fiscais",
  "Redes sociais e WhatsApp",
  "Extratos do banco e da maquininha",
  "Anotações em papel",
  "Ainda não guardo dados",
  "Outro",
] as const;

export const FORMATOS = [
  "Painel na internet",
  "Relatório em PDF",
  "No celular",
  "Por e-mail",
] as const;

export const FREQUENCIAS = [
  "Toda semana",
  "Todo mês",
  "A cada três meses",
  "Ainda não sei",
] as const;

const texto = (min: number, max: number, vazio: string) =>
  z.string({ required_error: vazio, invalid_type_error: vazio })
    .trim()
    .min(min, vazio)
    .max(max, `Use no máximo ${max} caracteres.`);

const lista = <T extends readonly [string, ...string[]]>(opcoes: T, vazio: string) =>
  z
    .array(z.enum(opcoes, { errorMap: () => ({ message: "Opção inválida." }) }), {
      required_error: vazio,
      invalid_type_error: vazio,
    })
    .min(1, vazio)
    .max(opcoes.length);

const opcional = z.string().trim().max(200, "Use no máximo 200 caracteres.").default("");

const outroPreenchido =
  (lista: "necessidades" | "dados", campo: "necessidadesOutro" | "dadosOutro") =>
  (v: Record<string, unknown>, ctx: z.RefinementCtx) => {
    const marcados = v[lista] as string[] | undefined;
    const outro = String(v[campo] ?? "").trim();
    if (marcados?.includes("Outro") && !outro) {
      ctx.addIssue({ code: "custom", path: [campo], message: "Conte qual é o outro item." });
    }
  };

const etapa1 = z.object({
  segmento: texto(2, 120, "Informe o segmento ou ramo."),
  porte: z.enum(PORTES, { errorMap: () => ({ message: "Escolha uma faixa de porte." }) }),
  cidade: texto(2, 120, "Informe a cidade."),
});

const etapa2 = z.object({
  necessidades: lista(NECESSIDADES, "Marque pelo menos uma necessidade."),
  necessidadesOutro: opcional,
});

const etapa3 = z.object({
  controle: z.enum(CONTROLES, {
    errorMap: () => ({ message: "Escolha como a empresa controla hoje." }),
  }),
  dados: lista(DADOS, "Marque pelo menos uma opção."),
  dadosOutro: opcional,
});

const etapa4 = z.object({
  formatos: lista(FORMATOS, "Marque pelo menos um formato."),
  frequencia: z.enum(FREQUENCIAS, {
    errorMap: () => ({ message: "Escolha uma frequência." }),
  }),
});

const etapa5 = z.object({
  nome: texto(2, 120, "Informe seu nome."),
  email: z
    .string({ required_error: "Informe seu e-mail." })
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido.")
    .max(160, "Use no máximo 160 caracteres."),
  telefone: z
    .string()
    .trim()
    .max(30, "Use no máximo 30 caracteres.")
    .refine((t) => t === "" || /^[\d\s()+.-]{8,30}$/.test(t), "Informe um telefone só com números, ou deixe em branco.")
    .default(""),
});

/** Etapas do formulário, na ordem. A validação do cliente usa uma por vez. */
export const ETAPAS = [
  etapa1,
  etapa2.superRefine(outroPreenchido("necessidades", "necessidadesOutro")),
  etapa3.superRefine(outroPreenchido("dados", "dadosOutro")),
  etapa4,
  etapa5,
] as const;

export const interesseSchema = etapa1
  .merge(etapa2)
  .merge(etapa3)
  .merge(etapa4)
  .merge(etapa5)
  .superRefine(outroPreenchido("necessidades", "necessidadesOutro"))
  .superRefine(outroPreenchido("dados", "dadosOutro"));

export type Interesse = z.infer<typeof interesseSchema>;

/** Linhas "pergunta: resposta", usadas no resumo da tela e no e-mail. */
export function linhasResumo(d: Interesse): [string, string][] {
  const comOutro = (itens: string[], outro: string) =>
    itens.map((i) => (i === "Outro" && outro.trim() ? `Outro: ${outro.trim()}` : i)).join("; ");
  return [
    ["Segmento ou ramo", d.segmento],
    ["Porte", d.porte],
    ["Cidade", d.cidade],
    ["Necessidades", comOutro(d.necessidades, d.necessidadesOutro)],
    ["Como controla hoje", d.controle],
    ["Dados que já tem", comOutro(d.dados, d.dadosOutro)],
    ["Formato para receber", d.formatos.join("; ")],
    ["Frequência", d.frequencia],
    ["Nome", d.nome],
    ["E-mail", d.email],
    ["Telefone", d.telefone || "Não informado"],
  ];
}

export function emailInteresse(d: Interesse, esc: (s: string) => string) {
  const linhas = linhasResumo(d);
  return {
    subject: `[Sistema Otimiza] Interesse de ${d.nome} (${d.segmento}, ${d.cidade})`,
    replyTo: d.email,
    text: ["Novo interesse no Sistema Otimiza (questionário do site)", ...linhas.map(([k, v]) => `${k}: ${v}`)].join("\n"),
    html: `<h2>Novo interesse no Sistema Otimiza</h2><p>Questionário do site.</p><table cellpadding="6">${linhas
      .map(([k, v]) => `<tr><th align="left" valign="top">${esc(k)}</th><td>${esc(v)}</td></tr>`)
      .join("")}</table>`,
  };
}
