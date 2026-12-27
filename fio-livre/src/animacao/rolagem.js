/**
 * Converte a rolagem nativa em cena + progresso. O palco usa position: sticky;
 * nada intercepta roda, toque ou teclado.
 */
import { LINHAS } from '../dados/linhas.js';
export const TRECHOS = [['abertura', 1.1], ...LINHAS.map(l => [l.id, .8]), ['fio', 3.8]];   // duração de cada cena, em alturas de tela
const INICIO = TRECHOS.map((_, i) => TRECHOS.slice(0, i).reduce((s, t) => s + t[1], 0));
export const TOTAL = TRECHOS.reduce((s, t) => s + t[1], 0);

export function criarRolagem(palco, aoMudar) {
  const topo = () => palco.getBoundingClientRect().top + scrollY, tela = () => palco.firstElementChild.offsetHeight;
  let pedido = 0;
  const ler = () => {
    pedido = 0; const y = Math.max(0, (scrollY - topo()) / tela()); let i = TRECHOS.length - 1; while (i && y < INICIO[i]) i--;
    aoMudar(i, Math.min(1, (y - INICIO[i]) / TRECHOS[i][1]), y < TOTAL + 1);
  };
  const pedir = () => { pedido ||= requestAnimationFrame(ler); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
  return {
    ler,
    /** Leva a rolagem ao ponto da cena. Dentro do palco fixo o salto é invisível. */
    ir(i, local = .5, suave = false) { scrollTo({ top: Math.round(topo() + (INICIO[i] + TRECHOS[i][1] * local) * tela()), behavior: suave ? 'smooth' : 'instant' }); },
  };
}
