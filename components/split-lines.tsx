"use client";

import { Fragment, useLayoutEffect, useRef } from "react";

interface SplitLinesProps {
  as?: "h1" | "h2" | "h3";
  text: string;
  /** Trecho final em itálico (o "município a município" do topo). */
  em?: string;
  className?: string;
  delay?: number;
  id?: string;
}

/**
 * Título que entra linha a linha por trás de uma máscara (padrão do
 * iventions, sem SplitText). Cada palavra tem a própria máscara, e o atraso
 * vem da linha em que ela caiu (`--l`), medida no layout e refeita a cada
 * redimensionamento. As palavras são do React; só `--l` é escrito à mão.
 * O disparo é o `data-reveal` de sempre (scroll-reveal.tsx).
 */
export function SplitLines({ as: Tag = "h2", text, em, className, delay = 0, id }: SplitLinesProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const assign = () => {
      let line = -1;
      let top = -Infinity;
      for (const word of el.querySelectorAll<HTMLElement>(".ln-w")) {
        if (word.offsetTop > top + 4) {
          line++;
          top = word.offsetTop;
        }
        word.style.setProperty("--l", String(line));
      }
    };
    assign();
    const ro = new ResizeObserver(assign);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const words = [
    ...text.split(/\s+/).filter(Boolean).map((w) => ({ w, i: false })),
    ...(em ?? "").split(/\s+/).filter(Boolean).map((w) => ({ w, i: true })),
  ];

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal="lines"
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
      className={className}
    >
      {words.map(({ w, i }, k) => (
        <Fragment key={k}>
          <span className="ln-w">
            <span className={i ? "italic font-normal" : undefined}>{w}</span>
          </span>
          {k < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
