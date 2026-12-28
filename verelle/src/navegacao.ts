import { useSyncExternalStore } from "react";

/** Qual capítulo está sob o cabeçalho: a pílula do menu e a cor do texto seguem isto. */
export interface Lugar { id: string; tom: "claro" | "escuro" }
let lugar: Lugar = { id: "topo", tom: "escuro" };
const ouvintes = new Set<() => void>();

function medir() {
  let achado: HTMLElement | null = null;
  for (const el of document.querySelectorAll<HTMLElement>("[data-lugar]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= 44 && r.bottom > 44) achado = el;
  }
  if (!achado) return;
  const novo: Lugar = { id: achado.dataset.lugar!, tom: achado.dataset.tom === "claro" ? "claro" : "escuro" };
  if (novo.id === lugar.id && novo.tom === lugar.tom) return;
  lugar = novo;
  ouvintes.forEach((f) => f());
}

export const useLugar = () => useSyncExternalStore((f) => {
  if (!ouvintes.size) { addEventListener("scroll", medir, { passive: true }); requestAnimationFrame(medir); }
  ouvintes.add(f);
  return () => { ouvintes.delete(f); if (!ouvintes.size) removeEventListener("scroll", medir); };
}, () => lugar);
