import type { Metadata } from "next";
import { Figtree, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { FundoOndas } from "@/components/gl/fundo-ondas";
import { Header } from "@/components/header";
import { PageCurtain } from "@/components/page-curtain";
import { ScrollFx } from "@/components/scroll-fx";
import { ScrollReveal } from "@/components/scroll-reveal";
import { AvisoCookies } from "@/components/aviso-cookies";

// Manual de Marca, 04 Tipografia: Figtree nos títulos e no wordmark,
// Roboto Mono na assinatura, rótulos e números.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "600", "900"],
  style: ["normal", "italic"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://otimizaconsultoria.org"),
  // Código público de verificação do Google Search Console (não é segredo).
  verification: { google: "n6eoxR8HLde6Ocpz6p-y_Yi9RaG2Xeu1IH7vTs-i5Vc" },
  title: "Otimiza Consultoria Econômica",
  description:
    "Estudos socioeconômicos, de mercado e de bioeconomia para governos e empresas. Unimos bases públicas, pesquisa de campo e ciência de dados para embasar cada decisão.",
  openGraph: {
    title: "Otimiza Consultoria Econômica",
    description:
      "Estudos socioeconômicos, de mercado e de bioeconomia para governos e empresas.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        data-theme="ink"
        className={`${figtree.variable} ${robotoMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {/* Sem JS o observer nunca roda, e o conteúdo ficaria invisível. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}[data-reveal=clip]>*{clip-path:none!important}.ln-w>span{transform:none!important}`}</style>
        </noscript>

        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-paper focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-ink"
        >
          Pular para o conteúdo
        </a>
        {/* Fundo de ondas: um canvas fixo para todas as seções em tinta. */}
        <FundoOndas />
        <Header />
        {children}
        <ScrollReveal />
        <ScrollFx />
        <PageCurtain />
        <AvisoCookies />
      </body>
    </html>
  );
}
