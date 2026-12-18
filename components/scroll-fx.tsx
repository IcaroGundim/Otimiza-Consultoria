"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Liga a galeria horizontal presa (`html[data-hscroll]`, ver globals.css).
 *
 * Onde há CSS scroll-driven animations (Chrome, Edge, Safari 26+), quem move
 * a faixa é o próprio CSS, fora da thread principal. Onde não há (Firefox,
 * Safari antigo), isto escreve `--p` (0..1) nos `[data-scroll]` visíveis,
 * um rAF por rolagem no máximo.
 *
 * Teclado: Tab num painel fora da tela faria o navegador rolar o contêiner
 * preso por dentro (overflow: hidden ainda rola por foco). Em vez disso,
 * rola a página até o ponto em que aquele painel está na tela.
 */
export function ScrollFx() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.dataset.hscroll = "";
    const cleanups: (() => void)[] = [];

    for (const gal of document.querySelectorAll<HTMLElement>(".gal")) {
      const sticky = gal.querySelector<HTMLElement>(".gal-sticky");
      const track = gal.querySelector<HTMLElement>(".gal-track");
      if (!sticky || !track) continue;
      const onFocus = (event: FocusEvent) => {
        if (getComputedStyle(sticky).position !== "sticky") return;
        const panel = (event.target as Element).closest<HTMLElement>(".gal-panel, .gal-intro");
        if (!panel) return;
        // No quadro seguinte: a rolagem do próprio foco acontece depois deste evento.
        requestAnimationFrame(() => {
          sticky.scrollLeft = 0;
          const travel = track.scrollWidth - sticky.clientWidth;
          const pad = parseFloat(getComputedStyle(track).paddingLeft);
          const p = Math.min(1, Math.max(0, (panel.offsetLeft - pad) / Math.max(1, travel)));
          const top = gal.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top + p * (gal.offsetHeight - window.innerHeight), behavior: "instant" });
        });
      };
      gal.addEventListener("focusin", onFocus);
      cleanups.push(() => gal.removeEventListener("focusin", onFocus));
    }

    if (!CSS.supports("animation-timeline: view()")) {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"));
      let raf = 0;
      const update = () => {
        raf = 0;
        const vh = window.innerHeight;
        for (const el of els) {
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) continue;
          // 0 quando o topo encosta no topo da tela, 1 quando a base encosta na base.
          const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
          el.style.setProperty("--p", p.toFixed(4));
        }
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(update);
      };
      update();
      document.addEventListener("scroll", onScroll, { passive: true, capture: true });
      window.addEventListener("resize", onScroll);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        document.removeEventListener("scroll", onScroll, { capture: true });
        window.removeEventListener("resize", onScroll);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  return null;
}
