import { LINHAS, CENA_FIO, linhaPorId } from './dados/linhas.js';
import { FIOS } from './dados/fios.js';
import { criarRolagem, TRECHOS, TOTAL } from './animacao/rolagem.js';
import { criarVarredura } from './visual/varredura.js';
import { LEVE } from './visual/aparelho.js';
import { criarCabelo } from './visual/cabelo.js';
import { letrasGigantes } from './interface/letras.js';
import { montarVitrine } from './interface/vitrine.js';
import { iniciarSacola } from './interface/sacola.js';
import { iniciarSeletor } from './interface/seletor.js';
import { iniciarCompra } from './interface/compra.js';

const $ = s => document.querySelector(s), raiz = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('scrollRestoration' in history && !location.hash) history.scrollRestoration = 'manual';

for (const n of ['ir', 'cena', 'ancora']) document.querySelectorAll(`[data-${n}=fio]`).forEach(e => { e.dataset[n] = CENA_FIO; });
montarVitrine($('#vitrine')); raiz.classList.toggle('leve', LEVE);
const palcoEl = $('#palco'), cenas = [...document.querySelectorAll('.cena')], topo = $('#topo');
palcoEl.style.setProperty('--total', TOTAL + 1);
document.querySelectorAll('[data-ancora]').forEach(a => { const i = +a.dataset.ancora; a.style.setProperty('--em', TRECHOS.slice(0, i).reduce((s, t) => s + t[1], 0) + (i ? .12 : 0)); });

const sacola = iniciarSacola(), compra = iniciarCompra({ sacola }), varredura = criarVarredura($('#varredura'), { reduzido });
let palco = null, cabelo = null, alvo = 0, atual = 0, prog = 0, noPalco = true;

/* ---------- imagens das cenas: chegam pouco antes de serem vistas ---------- */
function trazer(i) {
  cenas[i]?.querySelectorAll('[data-srcset],[data-src]').forEach(e => { if (e.dataset.srcset) { e.srcset = e.dataset.srcset; delete e.dataset.srcset; } if (e.dataset.src) { e.src = e.dataset.src; delete e.dataset.src; } });
}

/* ---------- troca de cenas ---------- */
const CORES = [['#f0107d', '#ff8ccb', '#a30052'], ...LINHAS.map(l => l.cores.mecha), ['#5a2616', '#d98a5c', '#1f0c08']];
function mostrarCena(i) {
  trazer(i); if (raiz.classList.contains('pronto')) { trazer(i + 1); trazer(i - 1); }
  atual = i; cenas.forEach((c, j) => { c.classList.toggle('ativa', j === i); c.inert = j !== i; });
  topo.classList.toggle('topo--solto', i === 0); palco?.cena(i); cabelo?.ligar(noPalco && i === 0); aplicarProgresso();
}
async function trocar() {
  if (varredura.rodando) return;
  while (alvo !== atual) { palco?.pausar(true); await varredura.passar(CORES[alvo], Math.sign(alvo - atual), () => { mostrarCena(alvo); palco?.pausar(false); }); }
}
function aplicarProgresso() {
  const p = alvo === atual ? prog : alvo > atual ? 1 : 0; palco?.progresso(p); cenas[atual].style.setProperty('--p', p.toFixed(4));
  if (atual === CENA_FIO) seletor.mostrar(Math.min(FIOS.length - 1, Math.floor(p * FIOS.length)));
}
const seletor = iniciarSeletor({ aoEscolher: f => palco?.fio(f), aoPedir: n => { rolagem.ir(CENA_FIO, (n + .5) / FIOS.length); seletor.mostrar(n); } });
const rolagem = criarRolagem(palcoEl, (i, p, dentro) => {
  prog = p; if (i !== alvo) trazer(i); alvo = i; noPalco = dentro; palco?.ligar(dentro); cabelo?.ligar(dentro && atual === 0);
  topo.classList.toggle('topo--solto', atual === 0 && dentro);
  if (dentro) { aplicarProgresso(); trocar(); } else if (alvo !== atual && !varredura.rodando) mostrarCena(alvo);
});
seletor.mostrar(0); letrasGigantes(document); mostrarCena(0);

/* ---------- navegação e compra ---------- */
document.addEventListener('click', e => {
  const ir = e.target.closest('[data-ir]'), mais = e.target.closest('[data-adicionar]');
  if (mais) sacola.adicionar(linhaPorId(mais.dataset.adicionar));
  if (ir) { e.preventDefault(); const i = +ir.dataset.ir, perto = noPalco && Math.abs(i - alvo) <= 1 && !ir.closest('.troca'); rolagem.ir(i, i === 0 ? 0 : i === CENA_FIO ? .5 / FIOS.length : .3, perto && !reduzido);
    if (ir.closest('.troca')) focarTroca(i); }
});
function focarTroca(i) { const espera = () => { if (varredura.rodando || atual !== i) return requestAnimationFrame(espera); (cenas[i].querySelector('.troca [aria-current]') ?? cenas[i].querySelector('[aria-checked=true]'))?.focus({ preventScroll: true }); }; requestAnimationFrame(espera); }
$('#fio-adicionar').onclick = () => sacola.adicionar(seletor.linha);
const fixo = palcoEl.firstElementChild;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || reduzido || !noPalco) return; const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
  palco?.ponteiro(x, y); if (atual === 0) cabelo?.puxar(e.movementX * .0012); fixo.style.setProperty('--mx', x.toFixed(3)); fixo.style.setProperty('--my', y.toFixed(3));
}, { passive: true });
if (!reduzido) criarCabelo($('#modelo'), $('#modelo img')).then(c => {
  cabelo = c; c.ligar(noPalco && atual === 0); const b = $('#balancar'); b.hidden = false; b.onclick = () => { c.balancar(); palco?.balancar(); };
}).catch(e => console.info('Fio Livre: cabelo parado.', e?.message ?? e));

/* ---------- 3D sob demanda ---------- */
const temWebGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const pacote3d = !temWebGL ? Promise.reject(new Error('sem WebGL')) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/cena3d.js'; s.onload = () => ok(window.FioLivre3D); s.onerror = no; document.head.append(s); });
const palcoPronto = pacote3d.then(async m => {
  palco = await m.criarPalco($('#palco-3d'), LINHAS, { reduzido });
  const painel = document.querySelector('.fio__escolha').parentElement;
  const medir = () => { const b = [...painel.querySelectorAll('.cartao')].reduce((s, c) => Math.min(s, c.offsetTop), innerHeight); palco.painel(innerHeight - b + 6); }; medir(); addEventListener('resize', medir);
  palco.fio(FIOS.find(f => f.id === $('#fio-codigo').textContent)); if (atual) palco.cena(atual); aplicarProgresso(); palco.ligar(noPalco); raiz.classList.add('tem-3d');
}).catch(e => console.info('Fio Livre: usando imagens de reserva.', e?.message ?? e));

const espera = ms => new Promise(ok => setTimeout(ok, ms));
Promise.race([Promise.all([palcoPronto, document.fonts.ready, espera(reduzido ? 0 : 650)]), espera(LEVE ? 2500 : 4000)]).then(async () => {
  if (location.hash && $(location.hash)) $(location.hash).scrollIntoView();
  rolagem.ler(); raiz.classList.add('pronto'); setTimeout(() => trazer(atual + 1), 900); await espera(reduzido ? 0 : 620); if (atual === 0) { palco?.abrir(); await espera(500); cabelo?.balancar(); }
});
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); pacote3d.then(async m => {
  const v = m.criarVisualizador($('#compra-3d'), { reduzido }); await compra.usarVisor(v);
  new IntersectionObserver(x => compra.visivel(x[0].isIntersecting)).observe($('#compra'));
}).catch(() => {}); }, { rootMargin: '60% 0px' }).observe($('#compra'));
