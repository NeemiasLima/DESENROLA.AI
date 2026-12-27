import { FIOS } from '../dados/fios.js';
import { produtoPorId, precoHTML } from '../dados/linhas.js';
import { mechaSVG } from '../visual/mecha-svg.js';

/** Grupo de opções (radiogroup): Tab entra, setas trocam, toque e clique funcionam igual. */
export function iniciarSeletor({ aoEscolher, aoPedir }) {
  const $ = s => document.querySelector(s), trilho = $('#fio-opcoes'); let i = -1;
  trilho.innerHTML = FIOS.map(f => `<button type="button" role="radio" aria-checked="false" tabindex="-1" aria-label="${f.id}, ${f.tipo.toLowerCase()}">${mechaSVG(f.forma, { traco: 3.1 - Math.min(1.2, f.forma.voltas * .06) })}<span>${f.id}</span></button>`).join('') + '<span class="trilho__marca" aria-hidden="true"></span>';
  const bts = [...trilho.querySelectorAll('button')];
  function mostrar(n) {
    if (n === i) return; i = n; const f = FIOS[n], l = produtoPorId(f.linha);
    bts.forEach((b, j) => { b.setAttribute('aria-checked', j === n); b.tabIndex = j === n ? 0 : -1; }); trilho.style.setProperty('--qt', FIOS.length); trilho.style.setProperty('--n', n);
    $('#fio-codigo').textContent = f.id; $('#fio-tipo').textContent = f.tipo; $('#fio-texto').textContent = f.texto;
    $('#fio-produto').textContent = l.nome; $('#fio-preco').innerHTML = precoHTML(l); $('#fio-frase').textContent = l.frase;
    $('#fio-reserva-pote').src = l.midia.recorte; $('#fio-reserva-pote').alt = l.nome;
    $('#fio-reserva-mechas').innerHTML = Array.from({ length: 9 }, (_, k) => `<i style="color:${['#4a1d14', '#24100d', '#e0107d'][k % 3]}">${mechaSVG(f.forma, { w: 60, h: 420, fios: 5, voltas: f.forma.voltas, traco: 4 })}</i>`).join('');
    aoEscolher(f, l);
  }
  trilho.addEventListener('click', e => { const n = bts.indexOf(e.target.closest('button')); if (n >= 0) aoPedir(n); });
  trilho.addEventListener('keydown', e => {
    const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: FIOS.length - 1 }[e.key]; if (n === undefined) return;
    e.preventDefault(); const j = (n + FIOS.length) % FIOS.length; aoPedir(j); bts[j].focus({ preventScroll: true });
  });
  return { mostrar, total: FIOS.length, get linha() { return produtoPorId(FIOS[i].linha); } };
}
