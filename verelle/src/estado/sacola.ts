import { useSyncExternalStore } from "react";
import { perfume, type PerfumeId, type Volume } from "../dados/catalogo";

export interface Item { id: PerfumeId; volume: Volume; qtd: number }
const CHAVE = "verelle:sacola";
export const MAX = 9;

function ler(): Item[] {
  try {
    const bruto: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    if (!Array.isArray(bruto)) return [];
    return bruto.filter((i): i is Item =>
      !!i && !!perfume(i.id) && (i.volume === 50 || i.volume === 100) && Number.isInteger(i.qtd) && i.qtd > 0 && i.qtd <= MAX);
  } catch { return []; }
}

let itens = ler();
let aberta = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };

function gravar(novos: Item[]) {
  itens = novos;
  try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* navegação privada */ }
  avisar();
}

const mesmo = (a: Item, id: PerfumeId, v: Volume) => a.id === id && a.volume === v;

export const sacola = {
  adicionar(id: PerfumeId, volume: Volume, qtd = 1) {
    const ja = itens.find((i) => mesmo(i, id, volume));
    gravar(ja
      ? itens.map((i) => (i === ja ? { ...i, qtd: Math.min(MAX, i.qtd + qtd) } : i))
      : [...itens, { id, volume, qtd: Math.min(MAX, qtd) }]);
    sacola.abrir();
  },
  mudar(id: PerfumeId, volume: Volume, qtd: number) {
    gravar(qtd < 1 ? itens.filter((i) => !mesmo(i, id, volume))
      : itens.map((i) => (mesmo(i, id, volume) ? { ...i, qtd: Math.min(MAX, qtd) } : i)));
  },
  remover: (id: PerfumeId, volume: Volume) => sacola.mudar(id, volume, 0),
  esvaziar: () => gravar([]),
  abrir() { aberta = true; avisar(); },
  fechar() { aberta = false; avisar(); },
};

// outra aba mudou a sacola
window.addEventListener("storage", (e) => { if (e.key === CHAVE) { itens = ler(); avisar(); } });

export const useItens = () => useSyncExternalStore(assinar, () => itens);
export const useAberta = () => useSyncExternalStore(assinar, () => aberta);
export const contar = (l: Item[]) => l.reduce((s, i) => s + i.qtd, 0);
export const subtotal = (l: Item[]) => l.reduce((s, i) => s + i.qtd * perfume(i.id)!.precos[i.volume], 0);
