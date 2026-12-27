/** Aparelhos que recebem o modo leve: toque, tela pequena, pouca memória/processador ou economia de dados. */
const q = m => matchMedia(m).matches, n = navigator;
export const LEVE = /[?&]qualidade=leve/.test(location.search) || (!/[?&]qualidade=alta/.test(location.search) &&
  (q('(pointer: coarse)') || q('(max-width: 760px)') || (n.hardwareConcurrency ?? 8) <= 2 || (n.deviceMemory ?? 8) <= 2 || !!n.connection?.saveData));

/** Ajusta a nitidez ao que o aparelho aguenta: se os quadros atrasam, reduz; nunca abaixo de `minimo`. */
export function criarRegulador(inicial, minimo, aplicar) {
  let valor = inicial, media = 16, n = 0; const fixo = /[?&]qualidade=alta/.test(location.search);
  return dt => {
    if (fixo || dt > .4) return; media += (dt * 1000 - media) * .08;
    if (++n > 45 && media > 27 && valor > minimo) { valor = Math.max(minimo, valor * .8); n = 0; media = 16; aplicar(valor); }
  };
}
