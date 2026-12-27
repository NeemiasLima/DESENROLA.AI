/** Mecha em SVG: ícone dos botões e cortina de reserva quando não há WebGL. */
export function mechaSVG(forma, { w = 40, h = 64, fios = 3, voltas, cor = 'currentColor', traco = 2.6 } = {}) {
  const liso = forma.voltas <= 1, n = voltas ?? (liso ? forma.voltas : 1 + forma.voltas * .5), amp = liso ? w * forma.raio * 12 : w * (.15 + forma.raio * 5.2) * (1 - forma.quebra * .28); let s = '';
  for (let f = 0; f < fios; f++) {
    const o = (f - (fios - 1) / 2) * traco * 1.5, pts = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90, a = t * n * Math.PI * 2; let c = Math.sin(a); c += (Math.asin(c) * 2 / Math.PI - c) * forma.quebra;
      pts.push(`${(w / 2 + c * amp * Math.min(1, t * 5) + o * (1 - t * .6)).toFixed(1)},${(2 + t * (h - 4) * (.62 + .38 * forma.comp)).toFixed(1)}`);
    }
    s += `<polyline points="${pts.join(' ')}"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${s}</svg>`;
}
