import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { travar } from "../movimento";

interface Props { rotulo: string; className: string; aoFechar: () => void; children: ReactNode }

/** <dialog> nativo: foco preso, Esc e fundo inerte vêm do navegador. */
export function Dialogo({ rotulo, className, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    const quem = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    d.focus({ preventScroll: true });
    const soltar = travar();
    return () => { soltar(); d.close(); quem?.isConnected && quem.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const d = ref.current!;
    const cancelar = (e: Event) => { e.preventDefault(); aoFechar(); };
    const fora = (e: MouseEvent) => { if (e.target === d) aoFechar(); };
    d.addEventListener("cancel", cancelar);
    d.addEventListener("click", fora);
    return () => { d.removeEventListener("cancel", cancelar); d.removeEventListener("click", fora); };
  }, [aoFechar]);
  return <dialog ref={ref} className={className} aria-label={rotulo} tabIndex={-1} data-lenis-prevent>{children}</dialog>;
}
