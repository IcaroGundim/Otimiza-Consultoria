"use client";

import { useEffect, useRef } from "react";
import { Logo } from "./logo";

/**
 * Rodada 5: o wordmark do fim de página. Enquanto ele está na tela, a marca
 * respira em laço: "Otimiza." recolhe até "O." (a rede neural com o ponto
 * vermelho) e volta, com pausa em cada estado. Fora da tela o laço para e a
 * palavra volta inteira, então cada chegada começa por "Otimiza.". O movimento
 * é CSS (globals.css, "Rodada 5 — design"); com movimento reduzido fica "O.",
 * parado. Centralizada (mx-auto + w-fit): ao recolher, o "O." fica no meio.
 *
 * Tom apagado (papel a ~28% sobre a tinta) e sem trama de pontos: é a
 * assinatura da página, não um segundo título. Decorativo para leitor de tela
 * (o logo com nome fica no cabeçalho).
 */
export function MarcaFim() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.9) el.dataset.estado = "laco";
        else if (!entry.isIntersecting) delete el.dataset.estado;
      },
      { threshold: [0, 0.9] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className="marca-fim mx-auto w-fit">
      <Logo variant="compact" ink="#4A4843" className="[--mark:15.5vw]" />
    </div>
  );
}
