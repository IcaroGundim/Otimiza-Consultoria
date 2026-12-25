import { Footer } from "@/components/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacidade · Otimiza",
  description: "Como a Otimiza trata os dados enviados pelos formulários do site.",
};

// Texto para aprovação dos sócios (19/12/2026). O prazo de guarda é proposta.
const ITENS: { titulo: string; texto: string }[] = [
  {
    titulo: "Quem cuida dos dados",
    texto:
      "Otimiza Consultoria Econômica, Rio Branco (AC). Contato para qualquer assunto de privacidade: otimizapiconsultora@gmail.com.",
  },
  {
    titulo: "O que coletamos",
    texto:
      "Só o que você escreve nos formulários de contato e do Sistema Otimiza: nome, e-mail, organização (se informar), o serviço de interesse e a sua mensagem ou respostas. Cookies de estatística (Google Analytics) só com a sua permissão, dada no aviso que aparece na primeira visita; sem ela, nenhum é gravado. Não usamos cookies de publicidade. A hospedagem registra dados técnicos de acesso, como o endereço IP, por segurança.",
  },
  {
    titulo: "Para que usamos",
    texto:
      "Para responder ao seu contato e, se você pedir, preparar uma proposta. É um procedimento feito a seu pedido (Lei 13.709/2018, art. 7º, V). Não vendemos nem repassamos os seus dados.",
  },
  {
    titulo: "Por onde passam",
    texto:
      "A mensagem é enviada por e-mail pelo serviço Resend, com servidores fora do Brasil, e fica na caixa de e-mail da Otimiza. Os cookies de estatística, quando autorizados, são do Google Analytics, com o IP anonimizado e relatórios só em números agregados.",
  },
  {
    titulo: "Como mudar de ideia",
    texto:
      "Para rever a escolha sobre cookies, use o link Cookies no rodapé de qualquer página.",
  },
  {
    titulo: "Por quanto tempo",
    texto:
      "Até 24 meses depois do último contato. Se a conversa virar contrato, os dados seguem os prazos legais do contrato. As estatísticas do Google Analytics ficam guardadas por até 14 meses.",
  },
  {
    titulo: "Seus direitos",
    texto:
      "Você pode pedir acesso, correção ou exclusão dos seus dados, ou saber com quem foram compartilhados (art. 18). Escreva para otimizapiconsultora@gmail.com.",
  },
];

export default function PrivacidadePage() {
  return (
    <>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <section data-theme="ink" className="relative z-10 overflow-x-clip bg-background pt-36 pb-16 md:pt-44 md:pb-24">
          <div className="container relative z-10">
            <h1 className="max-w-[14em] font-display font-semibold text-[clamp(2.4rem,6vw,5.5rem)] leading-[1] tracking-[-0.035em]">
              Privacidade
            </h1>
            <dl className="mt-12 flex max-w-[60ch] flex-col gap-8">
              {ITENS.map((i) => (
                <div key={i.titulo}>
                  <dt className="font-mono text-xs tracking-[0.08em] text-foreground">{i.titulo}</dt>
                  <dd className="mt-2 font-mono text-base leading-relaxed text-foreground/85 text-pretty">{i.texto}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-12 font-mono text-xs text-muted">Atualizado em 19/12/2026.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
