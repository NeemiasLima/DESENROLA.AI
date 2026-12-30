/** Roteiro da jornada: duração de cada capítulo em alturas de tela. */
export const CHAPTERS = [
  ['hero', 1.0], ['manifest', 2.6], ['gate', 1.1],
  ['terreno', 1.2], ['fundacao', 1.2], ['estrutura', 1.7], ['equipe', 1.5], ['fachada', 1.7], ['entrega', 1.1],
  ['aproximacao', 1.5], ['obra', 1.1], ['acabamento', 2.4], ['interior', 1.5],
] as const
export type Chapter = (typeof CHAPTERS)[number][0]

export const TOTAL = CHAPTERS.reduce((a, c) => a + c[1], 0)
const table = new Map<string, [number, number]>()
let acc = 0
for (const [k, d] of CHAPTERS) { table.set(k, [acc / TOTAL, (acc + d) / TOTAL]); acc += d }
export const range = (c: Chapter) => table.get(c)!
/** progresso local (0–1) do capítulo c no progresso global p; sem corte quando raw */
export const local = (p: number, c: Chapter, rawValue = false) => {
  const [a, b] = range(c)
  const t = (p - a) / (b - a)
  return rawValue ? t : Math.min(1, Math.max(0, t))
}
/** progresso global no ponto t do capítulo c */
export const at = (c: Chapter, t: number) => { const [a, b] = range(c); return a + (b - a) * t }
