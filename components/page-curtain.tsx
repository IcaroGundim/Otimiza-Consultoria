"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "./logo";

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
const IN_MS = 280; // cada folha cobre em 280 ms; a de tinta sai 70 ms depois
const OUT_MS = 300;
const LAG = 70; // total da cortina: 280 + 70 + 300 = 650 ms, mais a troca
const ROUTE_TIMEOUT = 1500; // rota lenta (dev compilando): a cortina sai assim mesmo

/**
 * Cortina papel → tinta com o "O." (padrão do iventions e do monument),
 * em links internos: troca de rota e salto por âncora. Ouve o clique em
 * captura na janela e só chama preventDefault — os onClick dos links
 * (selectService, fechar menu, preencher contato) continuam rodando, e o
 * Link do Next desiste porque o evento já vem "prevenido".
 *
 * Fora: links externos, PDFs, nova aba, teclas modificadoras e movimento
 * reduzido (aí vale o salto normal do navegador).
 */
export function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const arrived = useRef<(() => void) | null>(null);

  // Rota nova montada: libera a saída da cortina.
  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const paper = paperRef.current;
    const ink = inkRef.current;
    if (!wrap || !paper || !ink) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let busy = false;

    const slide = (el: HTMLElement, from: string, to: string, ms: number, delay = 0) =>
      el.animate([{ transform: from }, { transform: to }], {
        duration: ms,
        delay,
        easing: EASE,
        fill: "forwards",
      }).finished;

    const run = async (url: URL, samePage: boolean) => {
      busy = true;
      wrap.style.pointerEvents = "auto";
      await Promise.all([
        slide(paper, "translateY(100%)", "translateY(0)", IN_MS),
        slide(ink, "translateY(100%)", "translateY(0)", IN_MS, LAG),
      ]);

      if (samePage) {
        history.pushState(null, "", url.pathname + url.hash);
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) {
          target.scrollIntoView({ behavior: "instant", block: "start" });
          // Leva o ponto de partida do Tab para a seção, como o salto nativo.
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      } else {
        await new Promise<void>((resolve) => {
          arrived.current = resolve;
          window.setTimeout(resolve, ROUTE_TIMEOUT);
          router.push(url.pathname + url.search + url.hash);
        });
        await new Promise((r) => requestAnimationFrame(r));
      }

      await Promise.all([
        slide(ink, "translateY(0)", "translateY(-100%)", OUT_MS),
        slide(paper, "translateY(0)", "translateY(-100%)", OUT_MS, 40),
      ]);
      for (const el of [paper, ink]) el.getAnimations().forEach((a) => a.cancel());
      wrap.style.pointerEvents = "";
      busy = false;
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || /\.[a-z0-9]+$/i.test(url.pathname)) return;
      const samePage = url.pathname === location.pathname;
      if (samePage && !url.hash) return;
      if (reduce.matches) return;
      event.preventDefault();
      if (!busy) void run(url, samePage);
    };

    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={wrapRef} aria-hidden className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
      <div
        ref={paperRef}
        className="absolute inset-0 bg-paper"
        style={{ transform: "translateY(100%)" }}
      />
      <div
        ref={inkRef}
        data-theme="ink"
        className="absolute inset-0 flex items-center justify-center bg-background"
        style={{ transform: "translateY(100%)" }}
      >
        <div className="flex items-end gap-1.5">
          <Logo variant="symbol" mark={64} ink="#F5F1E8" />
          <span className="mb-1 size-3.5 rounded-full bg-red" />
        </div>
      </div>
    </div>
  );
}
