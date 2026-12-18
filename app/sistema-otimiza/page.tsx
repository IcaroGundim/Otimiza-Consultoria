import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Orbita } from "./orbita";
import { Questionario } from "./questionario";

export const metadata: Metadata = {
  title: "Sistema Otimiza (em construção) · Otimiza",
  description:
    "Clientes, finanças e fidelização da sua empresa num só sistema, mantido pela Otimiza.",
};

// Rodada 4. Texto provisório para aprovação do sócio (lista em
// RELATORIO_VERSAO.md). Sem preço, prazo, cliente-piloto nem promessa de
// resultado. Layout inspirado em gettakecontrol.app (produto no centro com
// cartões em órbita, texto em dois tons, três passos) e movimento em
// glebich.com (frase que se preenche com a rolagem, ponto vermelho no atual).

// Rodada 5: o topo diz o quê; os cartões, as partes; os passos, o como. A frase
// que se preenchia com a rolagem repetia o topo e os passos e saiu.
const LEAD = "Clientes, finanças e fidelização da sua empresa num só sistema.";

const BLOCOS = [
  { titulo: "Clientes.", texto: "Cadastro e histórico de compras.", ilus: "clientes", largo: true },
  { titulo: "Finanças.", texto: "Entradas e saídas do negócio.", ilus: "financas", largo: false },
  { titulo: "Fidelização.", texto: "Contato com quem já compra de você.", ilus: "fidelizacao", largo: false },
  { titulo: "Indicadores.", texto: "Os números do negócio num painel.", ilus: "leitura", largo: true },
] as const;

const PASSOS = [
  { titulo: "Você responde ao questionário.", texto: "Como a empresa se organiza hoje e que dados já tem." },
  { titulo: "A Otimiza monta e mantém o sistema.", texto: "Por uma mensalidade." },
  { titulo: "Um economista acompanha os números.", texto: "E aponta o que merece atenção." },
];

const reveal = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as React.CSSProperties;

export default function SistemaOtimizaPage() {
  return (
    <>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {/* ── Topo ── */}
        <section data-theme="ink" className="relative z-10 overflow-x-clip bg-background">
          <div className="container relative z-10 grid items-center gap-12 pt-36 pb-16 md:pt-44 lg:min-h-[92svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:pb-24">
            <div>
              <p
                data-reveal
                data-halftone-hole
                className="inline-flex h-8 items-center gap-2.5 rounded-[2px] border border-[#2A2724] bg-background px-3 font-mono text-xs uppercase tracking-[0.16em] text-foreground"
              >
                <span aria-hidden className="size-1.5 rounded-full bg-red" />
                Em construção
              </p>
              {/* O ponto final é o vermelho da marca, como no "O." */}
              <h1
                data-reveal="lines"
                style={reveal(90)}
                className="mt-8 font-display font-semibold text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] tracking-[-0.04em]"
              >
                <span className="ln-w">
                  <span>Sistema</span>
                </span>{" "}
                <span className="ln-w">
                  <span>
                    Otimiza<span className="text-red">.</span>
                  </span>
                </span>
              </h1>
              <p
                data-reveal
                data-halftone-hole="0.3"
                style={reveal(220)}
                className="mt-8 max-w-[46ch] font-mono text-base leading-relaxed text-foreground/85 text-pretty sm:text-lg"
              >
                {LEAD}
              </p>
              <div data-reveal style={reveal(320)} className="mt-10 w-fit">
                <Button asChild className="h-14 normal-case tracking-[0.02em] max-sm:text-sm">
                  <Link href="#interesse">Quero saber quando será lançado</Link>
                </Button>
              </div>
            </div>
            <div data-reveal style={reveal(260)}>
              <Orbita />
            </div>
          </div>
        </section>

        {/* ── 01 O que é ── Rodada 5: em tinta; os cartões seguem claros (tema próprio). */}
        <section data-theme="ink" className="relative z-10 overflow-x-clip bg-background py-20 text-foreground md:py-32">
          <div className="container relative z-10">
            <p data-reveal data-halftone-hole className="section-index">
              <span>O que é</span>
            </p>

            <ul className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3">
              {BLOCOS.map((b, i) => (
                <li
                  key={b.titulo}
                  data-theme="paper-light"
                  data-reveal
                  style={reveal(i * 90)}
                  className={`group/bloco flex flex-col overflow-hidden rounded-[4px] border border-border bg-[#FFFDF8] ${b.largo ? "md:col-span-2" : ""}`}
                >
                  <div aria-hidden className="relative h-44 border-b border-border bg-[#EFE9DC] md:h-52">
                    <Ilustracao kind={b.ilus} />
                  </div>
                  <div className="p-6 md:p-7">
                    <h2 className="max-w-[34ch] font-display text-xl leading-[1.3] tracking-[-0.01em] text-pretty md:text-2xl">
                      <span className="font-semibold text-foreground">{b.titulo}</span>{" "}
                      <span className="text-muted">{b.texto}</span>
                    </h2>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 02 Como funciona ── */}
        <section data-theme="ink" className="relative z-10 overflow-x-clip bg-background py-20 md:py-32">
          <div className="container relative z-10">
            <p data-reveal data-halftone-hole className="section-index">
              <span>Como funciona</span>
            </p>
            <h2
              data-reveal
              className="mt-8 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl md:text-6xl"
            >
              Em três passos<span className="text-red">.</span>
            </h2>
            {/* Linha do tempo: o fio se desenha ao entrar e o ponto vermelho marca o último passo. */}
            <ol data-reveal className="passos mt-16 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-8">
              {PASSOS.map((p, i) => (
                <li key={p.titulo} className="relative">
                  <div aria-hidden className="relative mb-8 h-px bg-[#2A2724]">
                    <span className="passos__fio absolute inset-0 origin-left bg-foreground" style={{ "--d": `${i * 220}ms` } as React.CSSProperties} />
                    <span className={`absolute -top-[4px] left-0 size-[9px] rounded-full ${i === PASSOS.length - 1 ? "bg-red" : "bg-foreground"}`} />
                  </div>
                  <h3 className="font-display text-2xl font-semibold leading-[1.15] tracking-[-0.02em] md:text-[28px]">
                    {p.titulo}
                  </h3>
                  <p data-halftone-hole="0.3" className="mt-4 max-w-[36ch] font-mono text-sm leading-[1.75] text-foreground/80">
                    {p.texto}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── 03 Questionário ── */}
        <section
          id="interesse"
          data-theme="paper-light"
          className="relative z-10 bg-background py-20 text-foreground md:py-32"
        >
          <div className="container grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div>
              <p data-reveal className="section-index">
                <span>Questionário</span>
              </p>
              <h2
                data-reveal
                className="mt-8 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-balance sm:text-5xl"
              >
                Conte como sua empresa funciona hoje.
              </h2>
              <p data-reveal style={reveal(120)} className="mt-6 max-w-[44ch] font-mono text-sm leading-[1.8] text-foreground/80">
                Avisamos pelo e-mail informado quando o Sistema Otimiza for lançado.
              </p>
              <p data-reveal style={reveal(180)} className="mt-6 max-w-[44ch] font-mono text-xs leading-[1.8] text-muted">
                As respostas vão só para o e-mail da Otimiza. Nada fica gravado no site.
              </p>
            </div>
            <div data-reveal style={reveal(120)}>
              <Questionario />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

/** Miniaturas em CSS dos quatro blocos; animam quando o cartão é revelado. */
function Ilustracao({ kind }: { kind: (typeof BLOCOS)[number]["ilus"] }) {
  if (kind === "clientes")
    return (
      <div className="absolute inset-0 flex flex-col justify-center gap-3 px-8 md:px-12">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="ilus-linha flex items-center gap-3" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
            <span className="size-6 flex-none rounded-full bg-[#111111]" style={{ opacity: 0.85 - i * 0.15 }} />
            <span className="h-1.5 rounded-full bg-[#111111]/30" style={{ width: `${46 - i * 6}%` }} />
            <span className="ml-auto h-1.5 w-12 rounded-full bg-[#111111]/15" />
          </div>
        ))}
      </div>
    );
  if (kind === "financas")
    return (
      <div className="absolute inset-x-8 bottom-8 top-10 flex items-end gap-2">
        {[34, 52, 41, 68, 57, 82].map((h, i) => (
          <span
            key={i}
            className="ilus-barra flex-1 origin-bottom bg-[#111111]"
            style={{ height: `${h}%`, opacity: i === 5 ? 0.95 : 0.3, "--d": `${i * 70}ms` } as React.CSSProperties}
          />
        ))}
      </div>
    );
  if (kind === "fidelizacao")
    return (
      <div className="absolute inset-0 flex items-center justify-center gap-2.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="ilus-selo size-7 rounded-full border-[1.5px] border-[#111111]"
            style={{ "--d": `${i * 110}ms` } as React.CSSProperties}
          />
        ))}
      </div>
    );
  return (
    <svg viewBox="0 0 400 140" className="absolute inset-x-8 inset-y-8 h-[calc(100%-4rem)] w-[calc(100%-4rem)]" fill="none">
      <path d="M0 110 H400 M0 70 H400 M0 30 H400" stroke="#111111" strokeOpacity="0.1" />
      <path
        className="ilus-traco"
        pathLength={1}
        d="M0 118 C 40 112, 70 96, 110 100 S 170 78, 210 82 S 280 52, 320 46 S 370 24, 396 18"
        stroke="#111111"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle className="ilus-ponto" cx="396" cy="18" r="6" fill="#F03A2E" />
    </svg>
  );
}
