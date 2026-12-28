import { useSyncExternalStore } from "react";
import { colecoes, perfumes, type ColecaoId, type FamiliaId, type PerfumeId } from "../dados/catalogo";
import { institucional } from "../dados/institucional";

/** Camadas que abrem por cima da página, cada uma com endereço próprio (#perfume-or-memoire). */
export type Rota =
  | { tipo: "inicio" }
  | { tipo: "colecao"; id: ColecaoId }
  | { tipo: "perfume"; id: PerfumeId }
  | { tipo: "pagina"; id: string }
  | { tipo: "checkout" };

function interpretar(hash: string): Rota {
  const h = decodeURIComponent(hash.replace(/^#/, ""));
  if (h === "checkout") return { tipo: "checkout" };
  const c = colecoes.find((x) => h === `colecao-${x.id}`);
  if (c) return { tipo: "colecao", id: c.id };
  const p = perfumes.find((x) => h === `perfume-${x.id}`);
  if (p) return { tipo: "perfume", id: p.id };
  if (institucional.some((x) => x.id === h)) return { tipo: "pagina", id: h };
  return { tipo: "inicio" };
}

let rota = interpretar(location.hash);
const ouvintes = new Set<() => void>();
window.addEventListener("hashchange", () => { rota = interpretar(location.hash); ouvintes.forEach((f) => f()); });

export const useRota = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; }, () => rota);

/** Fecha a camada sem empilhar histórico nem pular a rolagem. */
export function fecharCamada() {
  try { history.replaceState(null, "", location.pathname + location.search); } catch { location.hash = "topo"; }
  rota = { tipo: "inicio" };
  ouvintes.forEach((f) => f());
}

// filtro da vitrine: compartilhado com a descoberta olfativa
export interface Filtro { colecao: ColecaoId | null; familia: FamiliaId | null; favoritos: boolean }
let filtro: Filtro = { colecao: null, familia: null, favoritos: false };
const ouvF = new Set<() => void>();
export const filtrar = (f: Partial<Filtro>) => { filtro = { ...filtro, ...f }; ouvF.forEach((x) => x()); };
export const useFiltro = () => useSyncExternalStore((f) => { ouvF.add(f); return () => { ouvF.delete(f); }; }, () => filtro);
