"use client";

import { selectService, services } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

// Um painel só (Serviços); "Trabalhos" virou link direto para a seção.
type Panel = "servicos";

const PANEL_WIDTH: Record<Panel, number> = { servicos: 720 };
const EDGE = 16; // folga mínima entre o painel e a borda da janela

const linkClass =
  "uppercase inline-block whitespace-nowrap font-mono text-foreground/60 hover:text-foreground duration-150 transition-colors ease-out";

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  // Tom da seção que passa por baixo do menu (papel ou tinta).
  const [tone, setTone] = useState("ink");
  const [open, setOpen] = useState<Panel | null>(null);
  // `shown` é o último painel aberto (hoje só há um). `opens` remonta a lista a cada
  // abertura, o que refaz a entrada escalonada dos itens.
  const [shown, setShown] = useState<Panel>("servicos");
  const [opens, setOpens] = useState(0);
  const [geometry, setGeometry] = useState({ left: 0, width: 0, height: 0 });

  const sentinelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<Panel, HTMLButtonElement | null>>({
    servicos: null,
  });
  const contentRefs = useRef<Record<Panel, HTMLDivElement | null>>({
    servicos: null,
  });

  // Sentinela em vez de listener de scroll: o `overflow-x: hidden` do body faz
  // dele o container de rolagem, então window.scrollY não acompanha a página.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const probe = (barRef.current?.offsetHeight ?? 72) / 2;
      let nextTone = "ink";
      for (const el of document.querySelectorAll<HTMLElement>(
        "section[data-theme], footer[data-theme]"
      )) {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) nextTone = el.dataset.theme ?? "ink";
      }
      setTone(nextTone);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // O painel é um só e muda de posição, largura e altura entre os dois
  // conteúdos. Centraliza sob o gatilho e respeita a borda da janela.
  const measure = useCallback(() => {
    const bar = barRef.current;
    const trigger = triggerRefs.current[shown];
    const content = contentRefs.current[shown];
    if (!bar || !trigger || !content) return;

    const barBox = bar.getBoundingClientRect();
    const triggerBox = trigger.getBoundingClientRect();
    const width = Math.min(PANEL_WIDTH[shown], barBox.width - EDGE * 2);
    const center = triggerBox.left - barBox.left + triggerBox.width / 2;
    const left = Math.min(
      Math.max(center - width / 2, EDGE),
      barBox.width - width - EDGE
    );
    setGeometry({ left, width, height: content.offsetHeight });
  }, [shown]);

  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    for (const el of Object.values(contentRefs.current)) {
      if (el) observer.observe(el);
    }
    if (barRef.current) observer.observe(barRef.current);
    return () => observer.disconnect();
  }, [measure]);

  // Fecha com Esc e com clique fora do header.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      triggerRefs.current[open]?.focus();
      setOpen(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(null);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const toggle = (panel: Panel) => {
    if (open === panel) {
      setOpen(null);
      return;
    }
    setShown(panel);
    setOpen(panel);
    setOpens((n) => n + 1);
  };

  const close = () => setOpen(null);

  const trigger = (panel: Panel, label: string) => {
    const active = open === panel;
    return (
      <button
        ref={(el) => {
          triggerRefs.current[panel] = el;
        }}
        type="button"
        aria-expanded={active}
        aria-controls="header-panel"
        onClick={() => toggle(panel)}
        className={cn(
          "relative inline-flex items-center gap-2 uppercase font-mono cursor-pointer transition-colors duration-200 ease-out",
          active ? "text-foreground" : "text-foreground/60 hover:text-foreground"
        )}
      >
        {label}
        <ChevronDown
          aria-hidden
          size={14}
          strokeWidth={2}
          className={cn(
            "transition-transform duration-300 ease-(--ease-out-expo)",
            active && "rotate-180"
          )}
        />
        <span
          aria-hidden
          className={cn(
            "absolute left-0 right-0 -bottom-2 h-px bg-primary origin-left transition-transform duration-300 ease-(--ease-out-expo)",
            active ? "scale-x-100" : "scale-x-0"
          )}
        />
      </button>
    );
  };

  const stagger = (i: number, base = 60, gap = 35) =>
    ({ "--stagger": `${base + i * gap}ms` }) as React.CSSProperties;

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden
        className="absolute top-0 left-0 h-8 w-px pointer-events-none"
      />

      <div
        ref={barRef}
        data-header-bar
        data-theme={open ? "ink" : tone}
        className={cn(
          "fixed z-50 top-0 left-0 w-full text-foreground transition-[padding,background-color,border-color,color] duration-300 ease-out border-b",
          scrolled || open
            ? "py-4 md:py-5 bg-background/80 backdrop-blur-md border-border"
            : "pt-8 md:pt-14 pb-4 border-transparent"
        )}
      >
        <header className="flex items-center justify-between container">
          <Link href="/#inicio" aria-label="Ir para o início da página">
            <Logo variant="compact" className="[--mark:22px] md:[--mark:26px]" />
          </Link>
          <nav
            aria-label="Principal"
            className="flex max-lg:hidden absolute left-1/2 -translate-x-1/2 items-center justify-center gap-x-6 xl:gap-x-10"
          >
            <Link className={linkClass} href="/#inicio">
              Início
            </Link>
            {trigger("servicos", "Serviços")}
            <Link className={linkClass} href="/#trabalhos">
              Trabalhos
            </Link>
            <Link className={linkClass} href="/#diferenciais">
              Diferenciais
            </Link>
            <Link className={linkClass} href="/sistema-otimiza">
              Sistema Otimiza
            </Link>
          </nav>
          {/* Rodada 4: sem botão de convite. Só um link discreto, no estilo do menu. */}
          <Link className={cn(linkClass, "max-lg:hidden")} href="/#contato">
            Contato
          </Link>
          <MobileMenu />
        </header>

        <div
          id="header-panel"
          ref={panelRef}
          data-theme="ink"
          inert={!open}
          className="absolute max-lg:hidden overflow-hidden rounded-[4px] border border-border bg-ink shadow-[0_32px_64px_rgba(0,0,0,0.55)] origin-top"
          style={{
            top: "calc(100% + 8px)",
            left: geometry.left,
            width: geometry.width,
            height: geometry.height + 2,
            opacity: open ? 1 : 0,
            transform: open ? "none" : "translateY(-8px) scale(0.985)",
            visibility: open ? "visible" : "hidden",
            transition: [
              "left 380ms var(--ease-out-expo)",
              "width 380ms var(--ease-out-expo)",
              "height 380ms var(--ease-out-expo)",
              "opacity 200ms ease-out",
              "transform 320ms var(--ease-out-expo)",
              `visibility 0ms linear ${open ? "0ms" : "220ms"}`,
            ].join(", "),
          }}
        >
          <div
            ref={(el) => {
              contentRefs.current.servicos = el;
            }}
            className="absolute top-0 left-0 w-full"
          >
            <div key={`s${opens}`} className="grid grid-cols-2 gap-1 p-3">
              {services.map((service, i) => (
                <Link
                  key={service.id}
                  href={service.href ?? "/#servicos"}
                  onClick={() => {
                    if (!service.href) selectService(i);
                    close();
                  }}
                  style={stagger(i)}
                  className="group grid gap-y-1 rounded-[2px] px-3.5 py-4 transition-colors duration-150 ease-out hover:bg-[#1B1B1B] focus-visible:bg-[#1B1B1B] focus-visible:outline-none [animation:otz-drop_420ms_var(--ease-out-expo)_var(--stagger)_both]"
                >
                  <span className="font-display font-semibold text-[17px]">
                    {service.short}
                    {service.badge && (
                      <span className="ml-2 align-middle font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
                        {service.badge}
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-xs leading-[1.55] text-[#A3A099]">
                    {service.summary}
                  </span>
                </Link>
              ))}
            </div>
            <div className="flex items-center justify-end border-t border-border px-6 py-4 font-mono text-xs tracking-[0.06em]">
              <Link
                href="/#servicos"
                onClick={close}
                className="uppercase text-primary transition-colors duration-150 hover:text-foreground"
              >
                [Ver todos os serviços]
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
