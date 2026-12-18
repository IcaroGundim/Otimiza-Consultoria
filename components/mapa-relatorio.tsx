"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

const FULL = { src: "/mapa-potencialidades-acre-2340.webp", width: 2340, height: 1655 };
const ALT =
  "Mapa de Potencialidades do Acre: as cinco regionais com as cadeias produtivas de cada município e os eixos rodoviários e hidroviários";

/**
 * Mapa que amplia: o clique abre um <dialog> nativo (Esc fecha, foco preso
 * pelo navegador) com a imagem em tamanho real e rolagem nos dois eixos.
 */
export function MapZoom() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[2px] border border-border bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <Image
          src="/mapa-potencialidades-acre-1200.webp"
          alt={ALT}
          width={1200}
          height={849}
          sizes="(min-width: 1280px) 1200px, 100vw"
          priority
          className="h-auto w-full"
        />
        <span className="absolute bottom-3 right-3 rounded-[2px] bg-ink px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] text-paper transition-colors duration-150 group-hover:bg-[#2A2724]">
          [Ampliar mapa]
        </span>
      </button>
      <dialog
        ref={ref}
        aria-label="Mapa de Potencialidades do Acre em tamanho real"
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-ink p-0 backdrop:bg-black/80"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Fechar mapa ampliado"
          className="fixed right-4 top-4 z-10 grid size-11 cursor-pointer place-items-center rounded-[2px] border border-[#3A3A3A] bg-ink text-paper focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X aria-hidden size={20} />
        </button>
        <div className="size-full overflow-auto">
          {/* Imagem em tamanho natural: a rolagem é o zoom. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FULL.src}
            alt={ALT}
            width={FULL.width}
            height={FULL.height}
            loading="lazy"
            className="max-w-none"
          />
        </div>
      </dialog>
    </>
  );
}
