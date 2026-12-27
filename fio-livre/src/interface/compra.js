import { PRODUTOS, produtoPorId, precoHTML } from '../dados/linhas.js';
import { carrinho } from '../estado/carrinho.js';

export function iniciarCompra({ sacola }) {
  const $ = s => document.querySelector(s), fila = $('#fila'), caixa = $('#compra'); let linha = null, qtd = 1, visor = null, naTela = false;
  const FILTROS = [['Tudo', () => true], ['Cremes', p => !p.itens], ['Lançamentos', p => p.novo], ['Kits', p => p.itens]], filtros = $('#filtros');
  filtros.innerHTML = FILTROS.map(([n], i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join('');
  filtros.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const bs = [...filtros.children], passa = FILTROS[bs.indexOf(b)][1];
    bs.forEach(x => x.setAttribute('aria-pressed', x === b)); [...fila.children].forEach((li, i) => { li.hidden = !passa(PRODUTOS[i]); });
  };
  const selo = p => p.itens ? `Economize ${Math.round((1 - p.preco / p.de) * 100)}%` : p.novo ? 'Lançamento' : '';
  fila.innerHTML = PRODUTOS.map(p => `<li class="${p.itens ? 'kit' : ''}" style="--forte:${p.cores.forte};--sobre:${p.cores.texto ?? '#fff'}"><button type="button" data-linha="${p.id}" aria-pressed="false">
    <img class="fila__mecha" src="assets/img/ad-${p.mecha ?? (p.aderecos[1][0] === 'mecha-castanha' ? 'mecha-castanha' : 'mecha-amarela')}.webp" alt="" width="390" height="400" loading="lazy">
    <img class="fila__pote" src="${p.midia.recorte}" alt="" loading="lazy">${selo(p) ? `<em>${selo(p)}</em>` : ''}<strong>${p.nome}</strong><span>${precoHTML(p)}</span></button></li>`).join('');
  const quantia = q => { qtd = Math.max(1, Math.min(carrinho.max, q)); $('#qtd').textContent = qtd; $('#qtd-menos').disabled = qtd <= 1; $('#qtd-mais').disabled = qtd >= carrinho.max; $('#compra-preco').innerHTML = precoHTML(linha, qtd); };
  function tampa(aberta) { const b = $('#abrir-pote'); b.setAttribute('aria-pressed', aberta); const o = linha.itens ? 'os potes' : 'o pote'; b.textContent = (aberta ? 'Fechar ' : 'Abrir ') + o; visor?.abrir(aberta); }
  function modo(m) {
    caixa.classList.toggle('na-modelo', m === 'modelo'); $('#modos').hidden = !linha.foto || !visor;
    $('#modos').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m)); visor?.ligar(naTela && m !== 'modelo');
  }
  $('#modos').onclick = e => { const b = e.target.closest('button'); if (b) modo(b.dataset.modo); };
  function escolher(id) {
    linha = produtoPorId(id); const c = linha.cores;
    fila.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.linha === id));
    caixa.style.setProperty('--forte', c.forte); caixa.style.setProperty('--fundo', c.fundo); caixa.style.setProperty('--palco', c.palco); caixa.style.setProperty('--escura', c.escura);
    $('#compra-nome').textContent = linha.nome; $('#compra-descricao').textContent = linha.descricao; $('#compra-peso').textContent = linha.peso;
    $('#compra-texto-textura').textContent = linha.textura; $('#compra-rotulo').textContent = linha.itens ? 'No kit' : 'Textura'; $('#compra-textura').src = linha.midia.textura; $('#compra-textura').alt = `Creme ${linha.nome}`;
    $('#compra-foto').src = linha.midia.recorte; $('#compra-foto').alt = linha.nome; $('#compra-3d').setAttribute('aria-label', `${linha.nome} em 3D. Arraste ou use as setas para girar.`);
    if (linha.foto) {
      $('#compra-modelo-celular').srcset = `assets/img/modelo-${id}-celular.webp`; $('#compra-modelo').src = `assets/img/modelo-${id}.webp`; $('#compra-modelo').alt = `Modelo de cabelo cacheado sorrindo com o pote ${linha.nome} nas mãos`;
    }
    quantia(1); tampa(false); visor?.linha(linha); modo(linha.foto ? 'modelo' : '3d');
  }
  fila.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { escolher(b.dataset.linha); if (caixa.getBoundingClientRect().top > innerHeight * .75) caixa.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); } });
  $('#qtd-menos').onclick = () => quantia(qtd - 1); $('#qtd-mais').onclick = () => quantia(qtd + 1);
  $('#comprar-agora').onclick = () => { sacola.adicionar(linha, qtd); quantia(1); };
  $('#abrir-pote').onclick = e => tampa(e.currentTarget.getAttribute('aria-pressed') !== 'true');
  $('#compra-3d').addEventListener('keydown', e => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { e.preventDefault(); visor?.girar(d); } });
  escolher('morango');
  return { escolher, async usarVisor(v) { visor = v; await v.linha(linha); caixa.classList.add('com-3d'); modo(linha.foto ? 'modelo' : '3d'); },
    visivel(sim) { naTela = sim; visor?.ligar(sim && !caixa.classList.contains('na-modelo')); } };
}
