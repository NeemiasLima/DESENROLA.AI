"use client";

import { useSyncExternalStore } from "react";

/**
 * Relógio compartilhado, atualizado a cada 30 segundos.
 * Devolve null no servidor e na hidratação, para o HTML nunca sair com hora errada.
 */
let atual = 0;
const ouvintes = new Set<() => void>();
let intervalo: ReturnType<typeof setInterval> | undefined;

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  intervalo ??= setInterval(() => {
    atual = Date.now();
    ouvintes.forEach((o) => o());
  }, 30_000);
  return () => {
    ouvintes.delete(ouvinte);
    if (ouvintes.size === 0) {
      clearInterval(intervalo);
      intervalo = undefined;
    }
  };
}

export function useAgora(): number | null {
  return useSyncExternalStore(
    assinar,
    () => (atual ||= Date.now()),
    () => null,
  );
}
