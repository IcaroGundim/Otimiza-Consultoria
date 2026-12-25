import { ArrowUpRight } from "lucide-react";
import { MarcaFim } from "./marca-fim";
import { LinkCookies } from "./aviso-cookies";

// Rodada 5: sem a navegação repetida (o menu fixo do topo acompanha a página
// até aqui). Fica o essencial: direitos, o Instagram (só aqui no site) e a marca.
export function Footer() {
  return (
    <footer data-theme="ink" className="relative z-10 overflow-x-clip bg-background pt-12 md:pt-16">
      <div className="container relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-8">
        <p data-halftone-hole className="font-mono text-[11px] text-muted">
          © {new Date().getFullYear()} Otimiza Consultoria Econômica.{" "}
          <a
            href="/privacidade"
            className="underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Privacidade
          </a>{" "}
          <LinkCookies className="ml-3 underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
        </p>
        <a
          data-halftone-hole
          href="https://www.instagram.com/otimiza.ac/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram da Otimiza, @otimiza.ac (abre em nova aba)"
          className="group inline-flex items-center gap-1.5 font-mono text-xs text-foreground/70 transition-colors duration-300 ease-out hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
        >
          Instagram <span className="text-muted transition-colors duration-300 group-hover:text-primary">@otimiza.ac</span>
          <ArrowUpRight
            aria-hidden
            size={14}
            className="transition-transform duration-300 ease-(--ease-out-expo) group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>

      <div data-halftone-hole className="container relative z-10 mt-12 md:mt-16 pb-8 md:pb-12">
        <MarcaFim />
      </div>
    </footer>
  );
}
