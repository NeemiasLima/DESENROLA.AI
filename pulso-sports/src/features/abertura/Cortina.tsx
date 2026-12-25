"use client";

import { useEffect } from "react";
import { LinhaPulso } from "@/components/marca/LinhaPulso";

/** Abertura em CSS puro. O JavaScript só permite pular com clique ou tecla. */
export function Cortina() {
  useEffect(() => {
    const pular = () => (document.documentElement.dataset.abertura = "fora");
    const eventos = ["pointerdown", "keydown", "wheel"] as const;
    eventos.forEach((e) => window.addEventListener(e, pular, { once: true, passive: true }));
    const fim = setTimeout(remover, 2400);
    function remover() {
      eventos.forEach((e) => window.removeEventListener(e, pular));
    }
    return () => {
      clearTimeout(fim);
      remover();
    };
  }, []);

  return (
    <div className="cortina" aria-hidden>
      <span />
      <span />
      <LinhaPulso espessura={4} />
    </div>
  );
}
