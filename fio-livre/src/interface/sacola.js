import { carrinho } from '../estado/carrinho.js';
import { reais } from '../dados/linhas.js';

const $ = s => document.querySelector(s);

export function iniciarSacola() {
  const dlg = $('#sacola'), lista = $('#sacola-itens'), aviso = $('#aviso'); let some;
  const passo = nome => { dlg.dataset.passo = nome; if (nome === 'checkout') $('#checkout-titulo').focus(); };
  const abrir = () => { passo('itens'); if (!dlg.open) dlg.showModal(); document.documentElement.classList.add('trava'); };
  dlg.addEventListener('close', () => document.documentElement.classList.remove('trava'));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  carrinho.observar(({ itens, quantidade, subtotal }) => {
    document.querySelectorAll('[data-contador]').forEach(e => { e.textContent = quantidade; });
    $('#abrir-sacola').setAttribute('aria-label', `Abrir sacola, ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`);
    document.querySelectorAll('[data-subtotal]').forEach(e => { e.textContent = reais(subtotal); });
    dlg.classList.toggle('vazia', !itens.length); if (!itens.length) passo('itens');
    const foco = dlg.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
    lista.innerHTML = itens.map(({ linha, qtd, total }) => `
      <li class="item" style="--forte:${linha.cores.forte}">
        <span class="item__foto"><img src="${linha.midia.recorte}" alt="" width="64" height="96"></span>
        <div class="item__info"><strong>${linha.nome}</strong><span>${linha.peso} · ${reais(linha.preco)}</span>
          <div class="qtd" role="group" aria-label="Quantidade de ${linha.nome}">
            <button type="button" data-acao="menos" data-id="${linha.id}" data-foco="menos-${linha.id}" aria-label="Diminuir ${linha.nome}">−</button>
            <output>${qtd}</output>
            <button type="button" data-acao="mais" data-id="${linha.id}" data-foco="mais-${linha.id}" aria-label="Aumentar ${linha.nome}" ${qtd >= carrinho.max ? 'disabled' : ''}>+</button>
          </div></div>
        <div class="item__fim"><b>${reais(total)}</b><button type="button" class="link" data-acao="tirar" data-id="${linha.id}" aria-label="Remover ${linha.nome}">Remover</button></div>
      </li>`).join('');
    $('#checkout-itens').innerHTML = itens.map(i => `<li><span>${i.qtd} × ${i.linha.nome}</span><b>${reais(i.total)}</b></li>`).join('');
    if (foco) (dlg.querySelector(`[data-foco="${foco}"]:not(:disabled)`) ?? $('#fechar-sacola')).focus();
  });

  dlg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { acao, id } = b.dataset;
    const q = carrinho.resumo().itens.find(i => i.linha.id === id)?.qtd ?? 0;
    if (acao === 'mais') carrinho.definir(id, q + 1);
    if (acao === 'menos') carrinho.definir(id, q - 1);
    if (acao === 'tirar') { carrinho.remover(id); $('#fechar-sacola').focus(); }
    if (acao === 'checkout') passo('checkout');
    if (acao === 'voltar') { passo('itens'); $('#ir-checkout').focus(); }
    if (acao === 'esvaziar') { carrinho.esvaziar(); $('#fechar-sacola').focus(); }
    if (acao === 'fechar') dlg.close();
  });
  $('#abrir-sacola').addEventListener('click', abrir);

  return {
    abrir,
    adicionar(linha, qtd = 1) {
      carrinho.adicionar(linha.id, qtd);
      aviso.innerHTML = `<span><b>${linha.nome}</b> na sacola</span><button type="button">Ver sacola</button>`;
      aviso.querySelector('button').onclick = () => { aviso.classList.remove('on'); abrir(); };
      aviso.classList.add('on'); clearTimeout(some); some = setTimeout(() => aviso.classList.remove('on'), 3600);
      const c = $('#abrir-sacola'); c.classList.remove('pulo'); void c.offsetWidth; c.classList.add('pulo');
    },
  };
}
