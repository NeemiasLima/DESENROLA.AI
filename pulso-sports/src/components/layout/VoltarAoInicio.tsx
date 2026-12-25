"use client";

import { ArrowLeft, ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Elo } from "@/components/ui/Elo";

const FORMA =
  "fixed bottom-4 left-4 z-30 flex min-h-11 items-center gap-2 bg-amarelo px-3 font-interface text-[0.8125rem] sm:min-h-12 sm:gap-2.5 sm:px-4 sm:text-sm font-extrabold text-preto shadow-[0_6px_24px_rgb(0_0_0/.45)] transition-[transform,opacity,visibility] duration-300 hover:bg-branco focus-visible:outline-branco sm:bottom-6 sm:left-6";

/** Nas páginas internas, volta para a inicial. Na inicial, volta para o topo. */
export function VoltarAoInicio() {
  const caminho = usePathname();
  const naInicial = caminho === "/" || caminho.endsWith("/index.html") || caminho.endsWith("/");
  const [desceu, setDesceu] = useState(false);

  useEffect(() => {
    const aoRolar = () => setDesceu(window.scrollY > window.innerHeight);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  if (naInicial) {
    return (
      <nav aria-label="Topo">
        <button
          type="button"
          inert={!desceu}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={`${FORMA} ${desceu ? "" : "invisible translate-y-6 opacity-0"}`}
        >
          <ArrowUp size={19} aria-hidden />
          <span className="sm:hidden">Topo</span>
          <span className="max-sm:hidden">Voltar ao topo</span>
        </button>
      </nav>
    );
  }
  return (
    <nav aria-label="Voltar">
      <Elo href="/" className={FORMA}>
        <ArrowLeft size={19} aria-hidden />
        <span className="sm:hidden">Início</span>
        <span className="max-sm:hidden">Página inicial</span>
      </Elo>
    </nav>
  );
}
