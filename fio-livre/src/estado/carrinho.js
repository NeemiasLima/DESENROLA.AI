import { PRODUTOS, produtoPorId } from '../dados/linhas.js';

const CHAVE = 'fio-livre:sacola';
const MAX = 20;
const ouvintes = new Set();
let itens = ler();

function ler() {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    return Object.fromEntries(PRODUTOS.map(l => [l.id, Math.trunc(bruto[l.id])]).filter(([, q]) => q > 0).map(([id, q]) => [id, Math.min(q, MAX)]));
  } catch { return {}; }
}
function mudou(salvar = true) {
  if (salvar) try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* modo privado: a sacola vale só nesta visita */ }
  ouvintes.forEach(f => f(carrinho.resumo()));
}

export const carrinho = {
  max: MAX,
  definir(id, qtd) {
    if (!produtoPorId(id)) return;
    const q = Math.max(0, Math.min(MAX, Math.trunc(qtd) || 0));
    if (q) itens[id] = q; else delete itens[id];
    mudou();
  },
  adicionar(id, qtd = 1) { this.definir(id, (itens[id] || 0) + qtd); },
  remover(id) { this.definir(id, 0); },
  esvaziar() { itens = {}; mudou(); },
  resumo() {
    const lista = Object.entries(itens).map(([id, qtd]) => { const linha = produtoPorId(id); return { linha, qtd, total: linha.preco * qtd }; });
    return { itens: lista, quantidade: lista.reduce((s, i) => s + i.qtd, 0), subtotal: lista.reduce((s, i) => s + i.total, 0) };
  },
  observar(f) { ouvintes.add(f); f(this.resumo()); return () => ouvintes.delete(f); },
};

// mantém abas abertas em sincronia
addEventListener('storage', e => { if (e.key === CHAVE || e.key === null) { itens = ler(); mudou(false); } });
