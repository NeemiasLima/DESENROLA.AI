import { LINHAS, linhaPorId, reais } from '../dados/linhas.js';
import { carrinho } from '../estado/carrinho.js';

export function iniciarCompra({ sacola }) {
  const $ = s => document.querySelector(s), fila = $('#fila'), caixa = $('#compra'); let linha = null, qtd = 1, visor = null;
  fila.innerHTML = LINHAS.map(l => `<li style="--forte:${l.cores.forte};--sobre:${l.cores.texto ?? '#fff'}"><button type="button" data-linha="${l.id}" aria-pressed="false"><img src="${l.midia.recorte}" alt="" width="386" height="614" loading="lazy"><strong>${l.nome}</strong><span>${reais(l.preco)}</span></button></li>`).join('');
  const quantia = q => { qtd = Math.max(1, Math.min(carrinho.max, q)); $('#qtd').textContent = qtd; $('#qtd-menos').disabled = qtd <= 1; $('#qtd-mais').disabled = qtd >= carrinho.max; $('#compra-preco').textContent = reais(linha.preco * qtd); };
  function tampa(aberta) { const b = $('#abrir-pote'); b.setAttribute('aria-pressed', aberta); b.textContent = aberta ? 'Fechar o pote' : 'Abrir o pote'; visor?.abrir(aberta); }
  function escolher(id) {
    linha = linhaPorId(id); const c = linha.cores;
    fila.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.linha === id));
    caixa.style.setProperty('--forte', c.forte); caixa.style.setProperty('--fundo', c.fundo); caixa.style.setProperty('--escura', c.escura);
    $('#compra-nome').textContent = linha.nome; $('#compra-descricao').textContent = linha.descricao; $('#compra-peso').textContent = linha.peso;
    $('#compra-texto-textura').textContent = linha.textura; $('#compra-textura').src = linha.midia.textura; $('#compra-textura').alt = `Creme ${linha.nome}`;
    $('#compra-foto').src = linha.midia.recorte; $('#compra-foto').alt = `Pote ${linha.nome}`; $('#compra-3d').setAttribute('aria-label', `Pote ${linha.nome} em 3D. Arraste ou use as setas para girar.`);
    quantia(1); tampa(false); visor?.linha(linha);
  }
  fila.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { escolher(b.dataset.linha); if (caixa.getBoundingClientRect().top > innerHeight * .75) caixa.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); } });
  $('#qtd-menos').onclick = () => quantia(qtd - 1); $('#qtd-mais').onclick = () => quantia(qtd + 1);
  $('#comprar-agora').onclick = () => { sacola.adicionar(linha, qtd); quantia(1); };
  $('#abrir-pote').onclick = e => tampa(e.currentTarget.getAttribute('aria-pressed') !== 'true');
  $('#compra-3d').addEventListener('keydown', e => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { e.preventDefault(); visor?.girar(d); } });
  escolher(LINHAS[0].id);
  return { escolher, async usarVisor(v) { visor = v; await v.linha(linha); caixa.classList.add('com-3d'); } };
}
