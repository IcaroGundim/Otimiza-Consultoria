"use client";

import { useEffect, useRef } from "react";

/**
 * Painel abstrato com os quatro blocos do Sistema girando em volta, como os
 * cartões em volta do celular do gettakecontrol.app. É ilustração: barras e
 * linhas, sem número nem nome de cliente (a tela real ainda não existe).
 *
 * Movimento: o anel gira com a rolagem por CSS (`animation-timeline: view()`,
 * sem laço em JS) e a cena inclina de leve com o ponteiro, com a mola feita
 * por `transition`. Parado com movimento reduzido e em tela de toque; sem
 * suporte a scroll-timeline, o anel fica parado num ângulo bom.
 */
const CARDS = [
  { label: "Clientes", y: "6%", a: 20, glyph: "clientes" },
  { label: "Finanças", y: "58%", a: 110, glyph: "financas" },
  { label: "Fidelização", y: "30%", a: 200, glyph: "fidelizacao" },
  { label: "Indicadores", y: "68%", a: 290, glyph: "leitura" },
] as const;

export function Orbita() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || still.matches) return;

    const area = root.closest("section") ?? root;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      scene.style.setProperty("--tx", `${(-y * 8).toFixed(2)}deg`);
      scene.style.setProperty("--ty", `${(x * 14).toFixed(2)}deg`);
    };
    const onMove = (event: Event) => {
      const e = event as PointerEvent;
      const r = root.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 200)));
      y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 200)));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure className="relative">
      <div ref={rootRef} aria-hidden className="orbita relative mx-auto h-[300px] w-full max-w-[560px] md:h-[440px]">
        <div ref={sceneRef} className="orbita__cena absolute inset-0">
          {/* Painel central */}
          <div className="orbita__painel absolute left-1/2 top-1/2 flex w-[min(360px,72vw)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[6px] border border-[#2A2724] bg-[#141414] p-4 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] md:w-[380px] md:p-5">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-red" />
              <span className="h-1.5 w-20 rounded-full bg-paper/30" />
              <span className="ml-auto h-1.5 w-10 rounded-full bg-paper/15" />
            </div>
            <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 md:grid-cols-[84px_minmax(0,1fr)]">
              <div className="flex flex-col gap-2 border-r border-[#2A2724] pr-3">
                {[0.5, 0.3, 0.3, 0.3].map((o, i) => (
                  <span key={i} className="h-1.5 rounded-full bg-paper" style={{ opacity: o, width: `${90 - i * 12}%` }} />
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex h-16 items-end gap-1.5 md:h-24">
                  {[38, 52, 44, 66, 58, 74, 62, 88].map((h, i) => (
                    <span
                      key={i}
                      className="orbita__barra flex-1 rounded-t-[1px] bg-paper/25 last:bg-[#F2C500]"
                      style={{ height: `${h}%`, "--d": `${i * 60}ms` } as React.CSSProperties}
                    />
                  ))}
                </div>
                <svg viewBox="0 0 200 40" className="h-8 w-full md:h-10" fill="none">
                  <path
                    className="orbita__linha"
                    d="M2 34 C 30 30, 46 22, 70 24 S 110 12, 134 16 S 170 6, 198 4"
                    stroke="#F5F1E8"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                    pathLength={1}
                  />
                  <circle cx="198" cy="4" r="3" fill="#F03A2E" />
                </svg>
                {[0.25, 0.18, 0.18].map((o, i) => (
                  <span key={i} className="h-1.5 rounded-full bg-paper" style={{ opacity: o, width: `${100 - i * 22}%` }} />
                ))}
              </div>
            </div>
          </div>

          {/* Anel de cartões */}
          <div className="orbita__anel">
            {CARDS.map((c) => (
              <div
                key={c.label}
                className="orbita__card rounded-[4px] border border-[#DDD8CC] bg-[#FFFDF8] p-3 text-[#111111] shadow-[0_24px_40px_-24px_rgba(0,0,0,0.8)]"
                style={{ "--a": `${c.a}deg`, top: c.y } as React.CSSProperties}
              >
                {/* Sem rótulo: os nomes já estão nos cartões de "O que é" logo abaixo. */}
                <span className="block size-1.5 rounded-full bg-red" />
                <Glyph kind={c.glyph} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-center font-mono text-[11px] text-muted" data-halftone-hole>
        Ilustração. A tela do Sistema Otimiza ainda está em construção.
      </figcaption>
    </figure>
  );
}

function Glyph({ kind }: { kind: (typeof CARDS)[number]["glyph"] }) {
  if (kind === "clientes")
    return (
      <span className="mt-2.5 flex flex-col gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-[#111111]" style={{ opacity: 0.8 - i * 0.2 }} />
            <span className="h-1 rounded-full bg-[#111111]/25" style={{ width: `${70 - i * 14}%` }} />
          </span>
        ))}
      </span>
    );
  if (kind === "financas")
    return (
      <span className="mt-2.5 flex h-9 items-end gap-1">
        {[40, 65, 50, 85, 70].map((h, i) => (
          <span key={i} className="flex-1 bg-[#111111]" style={{ height: `${h}%`, opacity: i === 3 ? 0.9 : 0.35 }} />
        ))}
      </span>
    );
  if (kind === "fidelizacao")
    return (
      <span className="mt-2.5 flex items-center gap-1">
        {[1, 1, 1, 1, 0, 0].map((f, i) => (
          <span key={i} className={`size-3 rounded-full border border-[#111111] ${f ? "bg-[#111111]" : ""}`} />
        ))}
      </span>
    );
  return (
    <svg viewBox="0 0 100 30" className="mt-2.5 h-8 w-full" fill="none">
      <path d="M2 26 L 24 20 L 44 23 L 66 12 L 96 6" stroke="#111111" strokeWidth="1.5" />
      <circle cx="96" cy="6" r="3" fill="#F03A2E" />
    </svg>
  );
}
