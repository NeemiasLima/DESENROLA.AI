import { useSyncExternalStore } from "react";
import { perfume, type PerfumeId } from "../dados/catalogo";

const CHAVE = "verelle:favoritos";
let lista: PerfumeId[] = (() => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is PerfumeId => typeof x === "string" && !!perfume(x)) : [];
  } catch { return []; }
})();
const ouvintes = new Set<() => void>();

export function favoritar(id: PerfumeId) {
  lista = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
  try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch { /* navegação privada */ }
  ouvintes.forEach((f) => f());
}
export const useFavoritos = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; }, () => lista);
