"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import dims from "./dimensoes.json";
import type { ExcerptGroup } from "./trechos";

const SIZE: Record<string, number[]> = dims;
const src = (id: string, thumb = false) => `/mapa/trechos/${id}${thumb ? "-t" : ""}.webp`;
const label = (it: { page: number; caption?: string }) => it.caption ?? `Abertura do capítulo, página ${it.page}`;

/**
 * Trechos por capítulo: figura, legenda curta e fonte; relatos em texto.
 * O clique abre um <dialog> nativo (Esc fecha) com a imagem em tamanho de
 * leitura; setas do teclado e botões navegam entre as imagens.
 *
 * O reveal vai em cada item, nunca no bloco inteiro: o ScrollReveal só marca
 * quem tem 10% da própria altura na tela, e a galeria inteira (5 mil px ou
 * mais) ficava invisível em telas baixas.
 */
export function TrechosGaleria({ groups }: { groups: (ExcerptGroup & { id: string; heading: string })[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const flat = groups.flatMap((g) => g.items);
  const cur = flat[index];
  const go = (d: number) => {
    setIndex((i) => (i + d + flat.length) % flat.length);
    box.current?.scrollTo(0, 0);
  };

  return (
    <>
      <div className="flex flex-col gap-16">
        {groups.map((g) => (
          <div key={g.id} id={g.id} className="scroll-mt-28">
            <h3 data-reveal className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {g.heading}
            </h3>
            <ul className="mt-4 columns-1 gap-6 border-t border-foreground pt-6 min-[480px]:columns-2 lg:columns-3">
              {g.items.map((it) => {
                const [w, h] = SIZE[it.id];
                return (
                  <li key={it.id} data-reveal className="mb-8 break-inside-avoid">
                    <button
                      type="button"
                      onClick={() => {
                        setIndex(flat.indexOf(it));
                        setOpen(true);
                        ref.current?.showModal();
                      }}
                      aria-label={`Ampliar: ${label(it)}, página ${it.page} do relatório`}
                      className="group block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      <span className="block overflow-hidden rounded-[2px] border border-border bg-paper transition-colors duration-150 group-hover:border-foreground">
                        <Image
                          src={src(it.id, true)}
                          alt={it.alt}
                          width={600}
                          height={Math.round((600 * h) / w)}
                          sizes="(min-width: 1024px) 30vw, (min-width: 480px) 46vw, 92vw"
                          className="h-auto w-full"
                        />
                      </span>
                      {it.caption ? (
                        <span className="mt-3 block text-sm leading-snug text-foreground/90">{it.caption}</span>
                      ) : null}
                      <span className="mt-1 block font-mono text-xs text-muted">
                        p. {it.page}
                        {it.source ? ` · ${it.source}` : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {g.quotes ? (
              <div className="mt-4 grid gap-10 md:grid-cols-2">
                {g.quotes.map((q) => (
                  <figure key={q.page} data-reveal className="max-w-[46ch]">
                    <blockquote className="font-display text-xl font-medium leading-snug text-pretty">
                      “{q.text}”
                    </blockquote>
                    <figcaption className="mt-3 font-mono text-xs text-muted">
                      {q.label} · p. {q.page}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <dialog
        ref={ref}
        aria-label="Trecho do relatório em tamanho grande"
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-ink p-0 text-paper backdrop:bg-black/85"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-[#2A2724] px-4 py-3">
            <p aria-live="polite" className="min-w-0 truncate font-mono text-xs text-paper/85">
              <span className="tabular-nums">p. {cur.page}</span> · {label(cur)}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Trecho anterior"
                className="grid size-11 cursor-pointer place-items-center rounded-[2px] border border-[#3A3A3A] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ChevronLeft aria-hidden size={20} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Próximo trecho"
                className="grid size-11 cursor-pointer place-items-center rounded-[2px] border border-[#3A3A3A] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ChevronRight aria-hidden size={20} />
              </button>
              <button
                type="button"
                onClick={() => ref.current?.close()}
                aria-label="Fechar trecho ampliado"
                className="grid size-11 cursor-pointer place-items-center rounded-[2px] border border-[#3A3A3A] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <X aria-hidden size={20} />
              </button>
            </div>
          </div>
          <div ref={box} className="min-h-0 flex-1 overflow-auto p-4">
            {/* Imagem em 1200 px; a rolagem vertical é a leitura. Só monta aberto. */}
            {open ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={cur.id}
                src={src(cur.id)}
                alt={cur.alt}
                width={SIZE[cur.id][0]}
                height={SIZE[cur.id][1]}
                className="mx-auto h-auto w-full max-w-[1000px] bg-paper"
              />
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
