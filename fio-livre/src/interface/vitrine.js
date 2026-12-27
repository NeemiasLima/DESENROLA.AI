import { LINHAS, reais } from '../dados/linhas.js';

const seta = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/** Cenas de produto: fundo temático, nome gigante atrás do pote, cartão de compra e navegação entre linhas. */
export function montarVitrine(raiz) {
  raiz.outerHTML = LINHAS.map((l, i) => `
  <section class="cena cena--linha" data-cena="${i + 1}" data-linha="${l.id}" aria-labelledby="t-${l.id}" style="--forte:${l.cores.forte};--titulo:${l.cores.titulo};--letras:${l.cores.letras ?? 'var(--creme)'}">
    <picture class="cena__fundo"><source media="(max-aspect-ratio: 82/100)" srcset="assets/img/${l.id}-alto.webp" width="828" height="1472"><img src="assets/img/${l.id}-largo.webp" alt="" width="1766" height="993" loading="lazy"></picture>
    <div class="nome" aria-hidden="true"><p class="nome__menor">${l.palavras[0]}</p><p data-letras class="nome__maior">${l.palavras[1].toUpperCase()}</p></div>
    ${l.aderecos.map(([a, p]) => `<img class="adereco adereco--${p}" src="assets/img/ad-${a}.webp" alt="" width="400" height="400" loading="lazy">`).join('')}
    <img class="perto perto--a" src="assets/img/perto-${l.aderecos[0][0]}.webp" alt="" width="400" height="400" loading="lazy"><img class="perto perto--b" src="assets/img/perto-${l.aderecos[0][0]}.webp" alt="" width="400" height="400" loading="lazy">
    <div class="reserva reserva--linha"><img src="${l.midia.recorte}" alt="Pote ${l.nome}" width="386" height="614" loading="lazy"></div>
    <img class="frente creme" src="${l.midia.textura}" alt="" width="549" height="420" loading="lazy">
    <div class="frente cartao ficha"><h2 id="t-${l.id}">${l.nome}</h2><p>${l.frase}</p><div class="ficha__acao"><b class="preco">${reais(l.preco)}</b><button type="button" class="botao" data-adicionar="${l.id}" aria-label="Adicionar ${l.nome} à sacola">Adicionar</button></div></div>
    <nav class="frente troca" aria-label="Trocar de linha">
      <button type="button" class="troca__seta" data-ir="${i}" ${i ? '' : 'disabled'} aria-label="Linha anterior">${seta('M15 5l-7 7 7 7')}</button>
      ${LINHAS.map((o, j) => `<button type="button" class="troca__cor" data-ir="${j + 1}" style="--c:${o.cores.forte}" aria-label="${o.nome}" ${i === j ? 'aria-current="true"' : ''}></button>`).join('')}
      <button type="button" class="troca__seta" data-ir="${i + 2}" aria-label="${i === LINHAS.length - 1 ? 'Descubra seu fio' : 'Próxima linha'}">${seta('M9 5l7 7-7 7')}</button>
    </nav>
  </section>`).join('');
}
