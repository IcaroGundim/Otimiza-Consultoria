"use client";

import { useEffect, useState } from "react";

// ID público do Google Analytics 4 (não é segredo; aparece no código de qualquer site que usa GA).
// NEXT_PUBLIC_GA_ID, se existir na Vercel, substitui o ID padrão.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-VSRSR0S9T1";
const CHAVE = "otz-cookies"; // "sim" ou "nao"
const ABRIR = "otz-cookies-abrir"; // evento do link "Cookies" do rodapé

function carregarAnalytics() {
  if (!GA_ID || document.getElementById("ga4")) return;
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    // gtag exige o objeto arguments, não um array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, { anonymize_ip: true });
}

function lerEscolha(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

// Os três botões têm o mesmo peso visual: o guia de cookies da ANPD pede que recusar seja tão fácil quanto aceitar.
const botao =
  "h-11 border border-border px-4 uppercase tracking-[0.08em] transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function AvisoCookies() {
  const [mostrar, setMostrar] = useState(false);
  const [gerir, setGerir] = useState(false);
  const [estatistica, setEstatistica] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    const escolha = lerEscolha();
    if (escolha === "sim") carregarAnalytics();
    else if (escolha !== "nao") setMostrar(true);
    const abrir = () => {
      setEstatistica(lerEscolha() === "sim");
      setGerir(true);
      setMostrar(true);
    };
    window.addEventListener(ABRIR, abrir);
    return () => window.removeEventListener(ABRIR, abrir);
  }, []);

  const decidir = (sim: boolean) => {
    const antes = lerEscolha();
    try {
      localStorage.setItem(CHAVE, sim ? "sim" : "nao");
    } catch {}
    if (sim) carregarAnalytics();
    else if (antes === "sim") window.location.reload(); // retirou a permissão: recarrega sem o script
    setMostrar(false);
    setGerir(false);
  };

  if (!mostrar) return null;
  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Preferências de cookies"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-3xl border border-border bg-background/95 px-5 py-4 font-mono text-xs text-foreground/85 backdrop-blur sm:inset-x-6 sm:bottom-6 sm:text-sm"
    >
      {!gerir ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="min-w-0 flex-1 basis-64">
            Usamos cookies para melhorar a sua experiência no site. Você escolhe quais permitir.{" "}
            <a href="/privacidade" className="underline underline-offset-4 hover:text-primary">
              Privacidade
            </a>
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setGerir(true)} className={botao}>
              Gerenciar
            </button>
            <button type="button" onClick={() => decidir(false)} className={botao}>
              Recusar
            </button>
            <button type="button" onClick={() => decidir(true)} className={botao}>
              Aceitar
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <p className="text-foreground">Preferências de cookies</p>
          <div className="flex items-start justify-between gap-4 border-t border-border pt-3">
            <div>
              <p className="text-foreground">Necessários</p>
              <p className="text-muted">Fazem o site funcionar e guardam esta escolha.</p>
            </div>
            <span className="shrink-0 uppercase tracking-[0.08em] text-muted">Sempre ativos</span>
          </div>
          <label className="flex cursor-pointer items-start justify-between gap-4 border-t border-border pt-3">
            <span>
              <span className="block text-foreground">Estatísticas</span>
              <span className="block text-muted">Ajudam a entender quais páginas são mais úteis (Google Analytics).</span>
            </span>
            <input
              type="checkbox"
              checked={estatistica}
              onChange={(e) => setEstatistica(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-primary"
            />
          </label>
          <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-3">
            <button type="button" onClick={() => decidir(false)} className={botao}>
              Recusar todos
            </button>
            <button type="button" onClick={() => decidir(estatistica)} className={botao}>
              Salvar escolhas
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Link do rodapé para rever a escolha a qualquer momento. Só aparece quando há GA configurado.
export function LinkCookies({ className }: { className?: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(ABRIR))} className={className}>
      Cookies
    </button>
  );
}
