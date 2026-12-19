"use client";

import {
  CONTROLES,
  DADOS,
  ETAPAS,
  FORMATOS,
  FREQUENCIAS,
  linhasResumo,
  NECESSIDADES,
  PORTES,
  type Interesse,
} from "@/lib/sistema-interesse";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type Campo = keyof Interesse;
type Erros = Partial<Record<Campo, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const TITULOS = ["Sua empresa", "O que precisa", "Como é hoje", "Como quer receber", "Contato", "Resumo"];
const ULTIMA = TITULOS.length - 1; // a etapa do resumo

// Em que etapa mora cada campo: o erro do servidor leva de volta para ela.
const ETAPA_DO_CAMPO: Record<Campo, number> = {
  segmento: 0, porte: 0, cidade: 0,
  necessidades: 1, necessidadesOutro: 1,
  controle: 2, dados: 2, dadosOutro: 2,
  formatos: 3, frequencia: 3,
  nome: 4, email: 4, telefone: 4,
};

const VAZIO = {
  segmento: "", porte: "", cidade: "",
  necessidades: [] as string[], necessidadesOutro: "",
  controle: "", dados: [] as string[], dadosOutro: "",
  formatos: [] as string[], frequencia: "",
  nome: "", email: "", telefone: "",
};
type Respostas = typeof VAZIO;

const inputClass =
  "w-full h-12 px-4 bg-[#FFFDF8] border border-[#B9B3A6] rounded-[2px] text-foreground font-mono text-sm outline-none transition-[border-color,box-shadow] duration-200 hover:border-foreground/60 focus:border-foreground focus:shadow-[0_0_0_3px_rgba(17,17,17,0.12)] aria-invalid:border-[#B3261E]";
const labelClass = "block font-mono text-xs tracking-[0.08em] text-foreground mb-2";
const optionClass =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-[2px] border border-[#B9B3A6] bg-[#FFFDF8] px-4 py-2.5 font-mono text-sm text-foreground transition-[border-color,background-color] duration-200 hover:border-foreground/60 has-[:checked]:border-foreground has-[:checked]:bg-[#F5F1E8] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground";

export function Questionario() {
  const [etapa, setEtapa] = useState(0);
  const [r, setR] = useState<Respostas>(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [status, setStatus] = useState<Status>("idle");
  const [aviso, setAviso] = useState("");
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const okRef = useRef<HTMLDivElement>(null);
  const primeira = useRef(true);

  // A cada troca de etapa, o foco vai para o título dela (leitor de tela anuncia).
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    tituloRef.current?.focus();
  }, [etapa]);

  useEffect(() => {
    if (status === "success") okRef.current?.focus();
  }, [status]);

  const set = <K extends keyof Respostas>(campo: K, valor: Respostas[K]) => {
    setR((cur) => ({ ...cur, [campo]: valor }));
    setErros((cur) => ({ ...cur, [campo]: undefined }));
  };

  const alterna = (campo: "necessidades" | "dados" | "formatos", opcao: string) => {
    const atual = r[campo];
    let novo = atual.includes(opcao) ? atual.filter((o) => o !== opcao) : [...atual, opcao];
    // "Ainda não guardo dados" não combina com as outras opções de dados.
    if (campo === "dados" && opcao === "Ainda não guardo dados" && !atual.includes(opcao)) novo = [opcao];
    else if (campo === "dados" && opcao !== "Ainda não guardo dados") novo = novo.filter((o) => o !== "Ainda não guardo dados");
    set(campo, novo);
  };

  const focaCampo = (campo: Campo) => {
    requestAnimationFrame(() => {
      const el =
        document.getElementById(`q-${campo}`) ??
        document.querySelector<HTMLElement>(`[name="q-${campo}"]`);
      el?.focus();
    });
  };

  const valida = (n: number) => {
    const res = ETAPAS[n].safeParse(r);
    if (res.success) return true;
    const novos: Erros = {};
    for (const issue of res.error.issues) {
      const campo = issue.path[0] as Campo;
      if (!novos[campo]) novos[campo] = issue.message;
    }
    setErros(novos);
    const ordem = Object.keys(ETAPA_DO_CAMPO) as Campo[];
    const primeiro = ordem.find((c) => novos[c]);
    if (primeiro) focaCampo(primeiro);
    return false;
  };

  const avancar = () => {
    if (!valida(etapa)) return;
    setErros({});
    setEtapa((e) => Math.min(e + 1, ULTIMA));
  };

  const enviar = async () => {
    // Revalida tudo antes de enviar (o resumo não tem campos).
    for (let n = 0; n < ULTIMA; n++) {
      if (!valida(n)) {
        setEtapa(n);
        return;
      }
    }
    setStatus("submitting");
    setAviso("");
    try {
      const resp = await fetch("/api/sistema-interesse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(r),
      });
      const payload = (await resp.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: Campo };
      if (!resp.ok || !payload.ok) {
        if (payload.field && payload.field in ETAPA_DO_CAMPO) {
          setEtapa(ETAPA_DO_CAMPO[payload.field]);
          setErros({ [payload.field]: payload.error });
          focaCampo(payload.field);
        }
        throw new Error(payload.error || "Não foi possível enviar agora. Tente de novo em alguns minutos.");
      }
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setAviso(error instanceof Error ? error.message : "Falha de conexão. Tente de novo.");
    }
  };

  const erroProps = (campo: Campo) =>
    erros[campo] ? ({ "aria-invalid": true, "aria-describedby": `q-${campo}-erro` } as const) : {};

  const erro = (campo: Campo) =>
    erros[campo] ? (
      <p id={`q-${campo}-erro`} className="mt-2 font-mono text-xs text-[#B3261E]">
        {erros[campo]}
      </p>
    ) : null;

  const grupo = ({
    campo,
    legenda,
    opcoes,
    tipo,
    dica,
  }: {
    campo: "porte" | "controle" | "frequencia" | "necessidades" | "dados" | "formatos";
    legenda: string;
    opcoes: readonly string[];
    tipo: "radio" | "checkbox";
    dica?: string;
  }) => (
    <fieldset>
      <legend className={labelClass}>
        {legenda} <span aria-hidden className="text-[#B3261E]">*</span>
        {dica && <span className="ml-2 text-muted">{dica}</span>}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {opcoes.map((op, i) => {
          const marcado =
            tipo === "radio" ? r[campo as "porte"] === op : (r[campo as "dados"] as string[]).includes(op);
          return (
            <label key={op} className={optionClass}>
              <input
                type={tipo}
                id={i === 0 ? `q-${campo}` : undefined}
                name={`q-${campo}`}
                value={op}
                checked={marcado}
                {...erroProps(campo)}
                onChange={() =>
                  tipo === "radio"
                    ? set(campo as "porte", op)
                    : alterna(campo as "necessidades" | "dados" | "formatos", op)
                }
                className="size-4 flex-none accent-[#111111]"
              />
              {op}
            </label>
          );
        })}
      </div>
      {erro(campo)}
    </fieldset>
  );

  const texto = ({
    campo,
    rotulo,
    obrigatorio = true,
    ...rest
  }: {
    campo: "segmento" | "cidade" | "nome" | "email" | "telefone" | "necessidadesOutro" | "dadosOutro";
    rotulo: string;
    obrigatorio?: boolean;
  } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`q-${campo}`} className={labelClass}>
        {rotulo} {obrigatorio ? <span aria-hidden className="text-[#B3261E]">*</span> : <span className="text-muted">(opcional)</span>}
      </label>
      <input
        id={`q-${campo}`}
        value={r[campo]}
        onChange={(e) => set(campo, e.target.value)}
        required={obrigatorio}
        {...erroProps(campo)}
        className={inputClass}
        {...rest}
      />
      {erro(campo)}
    </div>
  );

  if (status === "success") {
    return (
      <div ref={okRef} tabIndex={-1} role="status" className="border-t border-foreground pt-8 outline-none">
        <p className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
          Respostas enviadas<span className="text-red">.</span>
        </p>
        <p className="mt-4 max-w-[52ch] font-mono text-sm leading-[1.8] text-foreground/80">
          Obrigado. Avisamos pelo e-mail {r.email} quando o Sistema Otimiza for lançado.
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (status === "submitting") return;
        if (etapa === ULTIMA) void enviar();
        else avancar();
      }}
      className="flex flex-col gap-8"
    >
      {/* Progresso: cinco fios, o ponto vermelho marca a etapa atual. */}
      <div>
        {/* Sem contador visível (pedido do sócio); o leitor de tela ainda ouve o progresso. */}
        <p className="sr-only" aria-live="polite">
          Etapa {etapa + 1} de {TITULOS.length}
        </p>
        <ol aria-hidden className="grid grid-cols-6 gap-1.5">
          {TITULOS.map((t, i) => (
            <li key={t} className="relative h-0.5 bg-[#DDD8CC]">
              <span
                className="absolute inset-0 origin-left bg-foreground transition-transform duration-500 ease-(--ease-out-expo)"
                style={{ transform: `scaleX(${i <= etapa ? 1 : 0})` }}
              />
              {i === etapa && <span className="absolute -top-[3px] right-0 size-2 rounded-full bg-red" />}
            </li>
          ))}
        </ol>
        <h3
          ref={tituloRef}
          tabIndex={-1}
          className="mt-6 font-display text-2xl font-semibold tracking-[-0.02em] outline-none md:text-3xl"
        >
          {TITULOS[etapa]}
        </h3>
      </div>

      <div key={etapa} className="otz-enter flex flex-col gap-6">
        {etapa === 0 && (
          <>
            {texto({ campo: "segmento", rotulo: "Segmento ou ramo", placeholder: "Ex.: barbearia, loja de roupas, clínica", autoComplete: "off" })}
            {grupo({ campo: "porte", legenda: "Porte (quantas pessoas trabalham)", opcoes: PORTES, tipo: "radio" })}
            {texto({ campo: "cidade", rotulo: "Cidade", placeholder: "Ex.: Rio Branco", autoComplete: "address-level2" })}
          </>
        )}

        {etapa === 1 && (
          <>
            {grupo({ campo: "necessidades", legenda: "O que a empresa precisa organizar?", dica: "Marque quantas quiser.", opcoes: NECESSIDADES, tipo: "checkbox" })}
            {r.necessidades.includes("Outro") && texto({ campo: "necessidadesOutro", rotulo: "Qual outra necessidade?" })}
          </>
        )}

        {etapa === 2 && (
          <>
            {grupo({ campo: "controle", legenda: "Como a empresa controla isso hoje?", dica: "O principal.", opcoes: CONTROLES, tipo: "radio" })}
            {grupo({ campo: "dados", legenda: "Que dados a empresa já tem, e em que formato?", dica: "Marque quantas quiser.", opcoes: DADOS, tipo: "checkbox" })}
            {r.dados.includes("Outro") && texto({ campo: "dadosOutro", rotulo: "Qual outro formato?" })}
          </>
        )}

        {etapa === 3 && (
          <>
            {grupo({ campo: "formatos", legenda: "Em que formato quer receber as informações?", dica: "Marque quantas quiser.", opcoes: FORMATOS, tipo: "checkbox" })}
            {grupo({ campo: "frequencia", legenda: "Com que frequência?", opcoes: FREQUENCIAS, tipo: "radio" })}
          </>
        )}

        {etapa === 4 && (
          <div className="grid gap-6 sm:grid-cols-2">
            {texto({ campo: "nome", rotulo: "Nome", autoComplete: "name" })}
            {texto({ campo: "email", rotulo: "E-mail", type: "email", autoComplete: "email", placeholder: "voce@empresa.com.br" })}
            {texto({ campo: "telefone", rotulo: "Telefone ou WhatsApp", obrigatorio: false, type: "tel", autoComplete: "tel", placeholder: "(68) 9 0000-0000" })}
          </div>
        )}

        {etapa === ULTIMA && (
          <div>
            <p className="max-w-[60ch] font-mono text-sm leading-[1.8] text-foreground/80">
              Confira as respostas antes de enviar. Para mudar alguma, use &quot;Alterar&quot;.
            </p>
            <dl className="mt-6 border-t border-foreground">
              {linhasResumo(r as unknown as Interesse).map(([k, v]) => {
                const campo = (
                  {
                    "Segmento ou ramo": "segmento", Porte: "porte", Cidade: "cidade",
                    Necessidades: "necessidades", "Como controla hoje": "controle",
                    "Dados que já tem": "dados", "Formato para receber": "formatos",
                    Frequência: "frequencia", Nome: "nome", "E-mail": "email", Telefone: "telefone",
                  } as Record<string, Campo>
                )[k];
                return (
                  <div key={k} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-b border-[#DDD8CC] py-3 sm:grid-cols-[200px_minmax(0,1fr)_auto]">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:pt-0.5">{k}</dt>
                    <dd className="col-start-1 font-mono text-sm text-foreground sm:col-start-2 sm:row-start-1">{v}</dd>
                    <dd className="col-start-2 row-span-2 row-start-1 self-center sm:col-start-3">
                      <button
                        type="button"
                        onClick={() => setEtapa(ETAPA_DO_CAMPO[campo])}
                        className="inline-flex min-h-6 items-center font-mono text-xs text-foreground underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                      >
                        Alterar<span className="sr-only">: {k}</span>
                      </button>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-[#DDD8CC] pt-6">
        {etapa > 0 && (
          <button
            type="button"
            onClick={() => {
              setErros({});
              setEtapa((e) => e - 1);
            }}
            className="inline-flex h-12 items-center px-1 font-mono text-sm uppercase tracking-[0.08em] text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Voltar
          </button>
        )}
        <button
          type="submit"
          // aria-disabled e não disabled: o botão desativado perde o foco do teclado.
          aria-disabled={status === "submitting"}
          className="relative inline-flex h-12 items-center overflow-hidden rounded-[2px] bg-ink px-6 font-mono text-sm font-medium uppercase tracking-[0.08em] text-paper transition-colors hover:bg-[#2A2724] aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {etapa < ULTIMA - 1
            ? "Continuar"
            : etapa === ULTIMA - 1
              ? "Revisar respostas"
              : status === "submitting"
                ? "Enviando..."
                : "Enviar respostas"}
          {status === "submitting" && (
            <span aria-hidden className="absolute bottom-0 left-0 h-[3px] w-2/5 bg-red [animation:otz-sweep_900ms_cubic-bezier(0.65,0,0.35,1)_infinite]" />
          )}
        </button>
        <p role="status" aria-live="polite" className="font-mono text-sm text-[#B3261E]">
          {status === "error" ? aviso : ""}
        </p>
      </div>
      <p className="mt-4 font-mono text-xs text-[#6B6760]">
        Usamos seus dados só para responder.{" "}
        <a href="/privacidade" className="underline underline-offset-4 hover:text-[#B3261E]">Privacidade</a>
      </p>
    </form>
  );
}
