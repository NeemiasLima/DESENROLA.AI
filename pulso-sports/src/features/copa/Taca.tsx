"use client";

import { useEffect, useRef } from "react";

/** Taça em WebGL. O three.js só é baixado quando ela aparece na tela. */
export function Taca({ comemorando }: { comemorando: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const ritmo = useRef(1);

  useEffect(() => {
    ritmo.current = comemorando ? 3.2 : 1;
  }, [comemorando]);

  useEffect(() => {
    const alvo = caixa.current;
    if (!alvo) return;
    let desfazer: (() => void) | undefined;
    let cancelado = false;
    const vigia = new IntersectionObserver(async ([entrada]) => {
      if (!entrada.isIntersecting || desfazer || cancelado) return;
      vigia.disconnect();
      const { montarTaca } = await import("./cenaDaTaca");
      if (cancelado) return;
      try {
        desfazer = montarTaca(alvo, () => ritmo.current);
      } catch {
        // Sem WebGL a página segue sem a taça: ela é só um enfeite.
      }
    });
    vigia.observe(alvo);
    return () => {
      cancelado = true;
      vigia.disconnect();
      desfazer?.();
    };
  }, []);

  return <div ref={caixa} aria-hidden className="mx-auto h-56 w-52" />;
}
