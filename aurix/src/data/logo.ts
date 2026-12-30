/**
 * Marca AURIX: letras construídas como chapas de aço, módulo de 100 unidades.
 * O X é um contraventamento: duas vigas cruzadas, a laranja passa por cima.
 */
export type Poly = [number, number][]
export interface Glyph { x: number; w: number; solids: { outer: Poly; holes?: Poly[]; accent?: boolean }[] }

const A: Glyph = {
  x: 0, w: 112,
  solids: [{ outer: [[0, 100], [41, 0], [71, 0], [112, 100], [85, 100], [77.5, 80], [34.5, 80], [27, 100]], holes: [[[42.5, 59], [69.5, 59], [56, 24]]] }],
}
const U: Glyph = { x: 122, w: 96, solids: [{ outer: [[0, 0], [26, 0], [26, 68], [35, 77], [61, 77], [70, 68], [70, 0], [96, 0], [96, 80], [76, 100], [20, 100], [0, 80]] }] }
const RR: Glyph = {
  x: 233, w: 98,
  solids: [{ outer: [[0, 0], [78, 0], [96, 18], [96, 50], [82, 64], [98, 100], [69, 100], [54.5, 67], [26, 67], [26, 100], [0, 100]], holes: [[[26, 23], [26, 45], [64, 45], [70, 39], [70, 29], [64, 23]]] }],
}
const I: Glyph = { x: 344, w: 26, solids: [{ outer: [[0, 0], [26, 0], [26, 100], [0, 100]] }] }
// a barra branca é interrompida onde a viga laranja cruza
const X: Glyph = {
  x: 381, w: 116,
  solids: [
    { outer: [[85, 0], [116, 0], [76.5, 46.5], [61, 28.2]] },
    { outer: [[0, 100], [31, 100], [55, 71.8], [39.5, 53.5]] },
    { outer: [[0, 0], [31, 0], [116, 100], [85, 100]], accent: true },
  ],
}
export const GLYPHS = [A, U, RR, I, X]
export const LOGO_W = 497
export const LOGO_H = 100

export const path = (p: Poly, ox = 0) => 'M' + p.map(([x, y]) => `${(x + ox).toFixed(1)} ${y}`).join('L') + 'Z'
export const solidPath = (g: Glyph, i: number, ox = g.x) => path(g.solids[i].outer, ox) + (g.solids[i].holes ?? []).map((h) => path(h, ox)).join('')
