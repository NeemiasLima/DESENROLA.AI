"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

/**
 * Janela sobre a página, com o <dialog> nativo: foco preso, Esc e leitor de
 * tela funcionam sem código extra. Clicar fora também fecha.
 */
export function Dialogo({
  aberto,
  aoFechar,
  titulo,
  children,
  className = "",
}: {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  // Ao trocar de ficha sem fechar, a nova começa do topo.
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [titulo]);

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={aoFechar}
      onClick={(e) => e.target === e.currentTarget && aoFechar()}
      className={`fixed m-auto w-[min(100vw,60rem)] overflow-y-auto overscroll-contain bg-preto-2 max-sm:mb-0 max-sm:mt-auto max-sm:h-[94dvh] sm:max-h-[90dvh] ${className}`}
    >
      {aberto && (
        <>
          <div className="pointer-events-none sticky top-0 z-20 flex h-0 justify-end">
            <button
              type="button"
              onClick={aoFechar}
              aria-label="Fechar"
              className="pointer-events-auto m-3 grid size-11 shrink-0 place-items-center bg-preto text-branco transition-colors hover:bg-amarelo hover:text-preto"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
