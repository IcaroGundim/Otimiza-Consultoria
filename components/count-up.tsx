"use client";

import { useEffect, useRef } from "react";

/**
 * Número que conta de zero até o valor quando entra na tela. Só recebe
 * números que já estão no conteúdo (o `meta` dos trabalhos). O servidor
 * entrega o valor final; se o número já nasce visível, não anima.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const offscreen = r.top > window.innerHeight || r.bottom < 0 || r.left > window.innerWidth;
    if (!offscreen) return;

    const target = Number.parseInt(value, 10);
    const pad = value.length;
    el.textContent = "0".padStart(pad, "0");
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / 1100);
          const eased = 1 - (1 - k) ** 4;
          el.textContent = String(Math.round(target * eased)).padStart(pad, "0");
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
