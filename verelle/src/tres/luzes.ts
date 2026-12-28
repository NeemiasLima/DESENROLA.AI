import { Color, Vector3, Vector4, type Texture } from "three";
import frascos from "../dados/frascos.json";
import type { PerfumeId } from "../dados/catalogo";

interface Medidas { w: number; h: number; d?: number; y?: number }
export interface Molde {
  forma: string; corpo: number[]; externo: number[][]; cavidade: number[][]; bisel: number; nivel: number;
  raio?: number; raioCavidade?: number; tampa: Medidas; rotulo: Medidas & { y: number };
}
interface Acabamento {
  molde: string; nome: string; liquido: number[]; vidro: number[]; metal: string; tampa: string; rotulo: string; foil: string; luz: string;
  tampaForma?: Partial<Medidas>; rotuloForma?: Partial<Medidas>;
}
export type Clima = "ambar" | "azul" | "rosa" | "aurora" | "violeta";

export const acabamento = (id: PerfumeId): Acabamento => frascos.acabamentos[id];
/** Molde da coleção com a tampa e o rótulo próprios do perfume. */
export function molde(id: PerfumeId): Molde {
  const a = acabamento(id), m = frascos.moldes[a.molde as keyof typeof frascos.moldes] as Molde;
  return { ...m, tampa: { ...m.tampa, ...a.tampaForma }, rotulo: { ...m.rotulo, ...a.rotuloForma } };
}

/** Cores em linear; as mesmas famílias de luz usadas nos renders da campanha. */
interface Luz { halo: number[]; borda: number[]; a: number[]; b: number[]; forca: number }
export const CLIMAS: Record<Clima, Luz> = {
  ambar: { halo: [1, 0.49, 0.18], borda: [0.40, 0.030, 0.034], a: [1, 0.52, 0.18], b: [1, 0.66, 0.30], forca: 0.9 },
  azul: { halo: [0.10, 0.24, 0.70], borda: [0.015, 0.05, 0.20], a: [0.26, 0.46, 1], b: [0.62, 0.76, 1], forca: 0.62 },
  rosa: { halo: [0.86, 0.20, 0.27], borda: [0.22, 0.015, 0.06], a: [1, 0.40, 0.48], b: [1, 0.74, 0.62], forca: 0.85 },
  aurora: { halo: [1, 0.60, 0.48], borda: [0.42, 0.13, 0.10], a: [1, 0.70, 0.60], b: [1, 0.86, 0.76], forca: 0.95 },
  violeta: { halo: [0.36, 0.10, 0.88], borda: [0.07, 0.008, 0.26], a: [0.54, 0.22, 1], b: [0.90, 0.40, 0.95], forca: 0.85 },
};

export type UniLuz = ReturnType<typeof criarLuz>;

/** Um único conjunto de uniforms compartilhado por fundo e vidro. */
export function criarLuz(clima: Clima) {
  const c = CLIMAS[clima];
  const cor = (v: number[]) => new Color().setRGB(v[0], v[1], v[2]);
  return {
    uHaloCor: { value: cor(c.halo) }, uHaloBorda: { value: cor(c.borda) },
    uLuzA: { value: cor(c.a) }, uLuzB: { value: cor(c.b) },
    uHalo: { value: new Vector4(0, 1.0, -4, 3.3) },
    uHaloForca: { value: c.forca }, uVarredura: { value: 0 }, uTempo: { value: 0 },
    uCheio: { value: 0 }, uCena: { value: null as Texture | null }, uCenaTam: { value: new Vector3(0, 0, 0) }, uContra: { value: new Vector3(0, 1, 0) },
  };
}
