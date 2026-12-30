export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** progresso linear de p entre a e b */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** progresso suavizado de p entre a e b */
export const sseg = (p: number, a: number, b: number) => smooth(seg(p, a, b))
export const outCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const outBack = (t: number, k = 1.2) => 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2)
/** 0→1→0 com patamar */
export const pulse = (p: number, a: number, b: number, e = 0.12) => {
  const w = (b - a) * e
  return sseg(p, a, a + w) * (1 - sseg(p, b - w, b))
}
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** Interpolação cúbica monotônica: passa por todas as chaves sem ultrapassar os valores. */
export function track(p: number, keys: readonly (readonly number[])[]): number[] {
  const n = keys.length
  if (p <= keys[0][0]) return keys[0].slice(1)
  if (p >= keys[n - 1][0]) return keys[n - 1].slice(1)
  let i = 0
  while (p > keys[i + 1][0]) i++
  const out: number[] = []
  const h = keys[i + 1][0] - keys[i][0]
  const t = (p - keys[i][0]) / h
  const slope = (j: number, k: number) => (keys[j + 1][k] - keys[j][k]) / (keys[j + 1][0] - keys[j][0])
  const tan = (j: number, k: number) => {
    if (j === 0 || j === n - 1) return 0
    const a = slope(j - 1, k)
    const b = slope(j, k)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  for (let k = 1; k < keys[0].length; k++) {
    const y0 = keys[i][k]
    const y1 = keys[i + 1][k]
    const m0 = tan(i, k) * h
    const m1 = tan(i + 1, k) * h
    const t2 = t * t
    const t3 = t2 * t
    out.push((2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1)
  }
  return out
}
