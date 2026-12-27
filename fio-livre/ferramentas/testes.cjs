// Testes no navegador. uso: node ferramentas/testes.cjs <url> [grupo]   (precisa do Playwright)
const { chromium } = require('playwright'); const url = process.argv[2] || 'http://localhost:5173/', so = process.argv[3];
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok    ' : '  FALHA ') + m); if (!c) falhas++; };
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function abrir(op = {}, u = url, extra = []) {
  const b = await chromium.launch({ args: [...args, ...extra] }), c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...op }), p = await c.newPage(); p.erros = [];
  p.on('pageerror', e => p.erros.push(e.message)); p.on('response', r => r.status() >= 400 && p.erros.push(r.status() + ' ' + r.url())); p.on('console', m => m.type() === 'error' && p.erros.push(m.text()));
  await p.goto(u); await p.waitForSelector('html.pronto'); await p.waitForTimeout(900); return { b, c, p };
}
const cenaEm = (p, i) => p.waitForFunction(i => document.querySelector('.cena.ativa').dataset.cena == i && document.querySelector('#varredura').hidden, i, { timeout: 25000 }).then(() => true, () => false);
const G = {
  async sacola() {
    const { b, p } = await abrir({ reducedMotion: 'reduce' }), n = () => p.textContent('#abrir-sacola [data-contador]'), sub = async () => (await p.textContent('.passo--itens [data-subtotal]')).replace(/\s/g, ' ');
    await p.evaluate(() => document.querySelector('#comprar').scrollIntoView()); await p.click('#fila [data-linha=power]'); await p.click('#qtd-mais'); ok((await p.textContent('#compra-preco')).includes('79,80'), 'quantidade 2 mostra R$ 79,80');
    await p.click('#comprar-agora'); ok(await n() === '2', 'adiciona 2 unidades'); await p.click('#fila [data-linha=brilho]'); ok(await p.textContent('#compra-nome') === 'Brilho Extremo', 'troca o produto'); await p.click('#comprar-agora');
    await p.click('#abrir-sacola'); ok(await sub() === 'R$ 119,70', 'subtotal de 3 itens R$ 119,70'); await p.click('[data-foco=mais-power]'); ok(await n() === '4', 'aumenta'); ok(await p.evaluate(() => document.activeElement.dataset.foco) === 'mais-power', 'foco continua no botão');
    await p.click('[data-foco=menos-power]'); await p.click('[data-foco=menos-power]'); ok(await sub() === 'R$ 79,80', 'diminui e recalcula'); await p.click('[data-acao=tirar][data-id=brilho]'); ok(await n() === '1', 'remove item');
    await p.reload(); await p.waitForSelector('html.pronto'); ok(await n() === '1', 'persiste ao recarregar'); await p.click('#abrir-sacola'); await p.click('#ir-checkout');
    ok(await p.isVisible('text=não há pagamento') && !(await p.$('dialog input')), 'checkout demonstrativo sem campos de cartão'); await p.click('[data-acao=esvaziar]'); ok(await p.isVisible('.sacola__vazia'), 'esvaziar mostra estado vazio');
    await p.keyboard.press('Escape'); ok(!(await p.evaluate(() => document.querySelector('#sacola').open)), 'Esc fecha');
    await p.evaluate(() => localStorage.setItem('fio-livre:sacola', '{"power":-3,"x":9,"brilho":"abc"}')); await p.reload(); await p.waitForSelector('html.pronto'); ok(await n() === '0', 'dados inválidos no armazenamento são ignorados');
    ok(!p.erros.length, 'sem erros ' + p.erros.join('|')); await b.close();
  },
  async novidades() {
    const { b, p } = await abrir({ viewport: { width: 1024, height: 700 } }); await p.waitForSelector('#modelo canvas'); ok(await p.isVisible('#balancar'), 'cabelo animado ativo');
    const topo = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const c = document.querySelector('#modelo canvas'), d = document.createElement('canvas'); d.width = 80; d.height = 60; const x = d.getContext('2d'); x.drawImage(c, 0, 0, 80, 60); const f = (a, b, w, h) => [...x.getImageData(a, b, w, h).data]; r({ cabelo: f(10, 4, 60, 22), rosto: f(36, 42, 8, 8) }); }))), dif = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
    await p.waitForTimeout(5000); await p.click('#balancar'); let mc = 0, mr = 0; const base = await topo(); for (let i = 0; i < 8; i++) { await p.waitForTimeout(90); const n = await topo(); mc = Math.max(mc, dif(n.cabelo, base.cabelo)); mr = Math.max(mr, dif(n.rosto, base.rosto)); }
    ok(mc > 3 && mr < mc / 4, `balançar mexe o cabelo (${mc.toFixed(1)}) e poupa o rosto (${mr.toFixed(1)})`);
    await p.evaluate(() => document.querySelector('#filtros').scrollIntoView({ behavior: 'instant' })); const n = () => p.locator('#fila li:visible').count();
    ok(await n() === 10, 'loja mostra 10 produtos'); await p.click('#filtros >> text=Kits'); ok(await n() === 2, 'filtro Kits'); await p.click('#filtros >> text=Lançamentos'); ok(await n() === 4, 'filtro Lançamentos'); await p.click('#filtros >> text=Tudo');
    await p.click('#fila [data-linha=coco]'); await p.waitForSelector('.com-3d'); const foto = () => p.isVisible('#compra-modelo'); ok(await foto() && (await p.getAttribute('#compra-modelo', 'alt')).includes('Coco'), 'coco mostra a modelo com o pote'); await p.click('#modos >> text=Em 3D'); ok(!(await foto()) && await p.isVisible('#abrir-pote'), 'alterna para o 3D'); await p.click('#fila [data-linha=nutricao]'); ok(!(await foto()) && !(await p.isVisible('#modos')), 'sabor sem foto fica só no 3D');
    await p.click('#fila [data-linha=kit-doce]'); await p.click('#comprar-agora'); await p.click('#abrir-sacola'); await p.waitForTimeout(700); ok((await p.textContent('.passo--itens [data-subtotal]')).includes('69,90'), 'kit entra na sacola por R$ 69,90');
    await p.reload(); await p.waitForSelector('html.pronto'); ok(await p.textContent('#abrir-sacola b') === '1', 'kit persiste'); ok(!p.erros.length, 'sem erros ' + p.erros.join('|')); await b.close();
  },
  async navegacao() {
    const { b, p } = await abrir({ viewport: { width: 1024, height: 640 } }); await p.click('text=Conheça a linha'); ok(await cenaEm(p, 1), 'CTA leva à vitrine');
    await p.click('.cena.ativa .troca [aria-label="Próxima linha"]'); ok(await cenaEm(p, 2), 'seta troca de linha'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.activeElement.closest('.cena')?.dataset.cena) === '2', 'foco acompanha a cena');
    await p.click('.cena.ativa .troca [aria-label="Definição Total"]'); ok(await cenaEm(p, 4), 'cor leva à linha'); await p.click('.cena.ativa .troca [aria-label="Beijo de Morango"]'); ok(await cenaEm(p, 6), 'morango abre pela vitrine'); await p.click('.cena.ativa [data-adicionar]'); ok(await p.textContent('#abrir-sacola b') === '1', 'compra na vitrine');
    await p.click('.topo >> text=Descubra seu fio'); ok(await cenaEm(p, 9), 'menu leva ao seletor'); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); ok(await cenaEm(p, 0), 'volta ao topo pela rolagem');
    ok(!p.erros.length, 'sem erros ' + p.erros.join('|')); await b.close();
  },
  async seletor() {
    const { b, p } = await abrir({ viewport: { width: 1024, height: 640 } }); await p.click('.topo >> text=Descubra seu fio'); await cenaEm(p, 9); const y0 = await p.evaluate(() => scrollY), prod = new Set();
    for (const f of ['1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B', '3C', '4A', '4B', '4C']) { await p.click(`#fio-opcoes >> text=${f}`); await p.waitForTimeout(120); prod.add(await p.textContent('#fio-produto')); if (await p.textContent('#fio-codigo') !== f || await p.getAttribute('#fio-opcoes [aria-checked=true]', 'aria-label').then(x => !x.startsWith(f))) ok(false, f); }
    ok(true, 'doze curvaturas por clique'); ok(prod.size === 8, 'sete linhas e o kit são sugeridas: ' + [...prod].join(', '));
    await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); ok(await p.textContent('#fio-codigo') === '1B', 'setas do teclado trocam'); ok(await p.evaluate(() => document.activeElement.textContent) === '1B', 'foco no selecionado');
    await p.click('#fio-adicionar'); ok(await p.textContent('#abrir-sacola b') === '1' && await cenaEm(p, 9), 'compra sem sair da cena');
    await p.mouse.move(500, 300); await p.mouse.wheel(0, 640 * 1.4); await p.waitForTimeout(700); ok(await p.evaluate(() => scrollY) > y0 && await p.textContent('#fio-codigo') !== '1B', 'rolagem nativa percorre as curvaturas'); ok(!p.erros.length, 'sem erros ' + p.erros.join('|')); await b.close();
  },
  async reservas() {
    { const { b, p } = await abrir({ reducedMotion: 'reduce', viewport: { width: 1024, height: 640 } }); await p.click('text=Conheça a linha'); ok(await cenaEm(p, 1), 'movimento reduzido: troca por dissolução'); await b.close(); }
    { const { b, p } = await abrir({ viewport: { width: 1024, height: 640 } }, url, ['--disable-gpu', '--disable-3d-apis']); ok(!(await p.evaluate(() => document.documentElement.classList.contains('tem-3d'))), 'sem WebGL: usa imagens'); await p.click('text=Conheça a linha'); ok(await cenaEm(p, 1) && await p.isVisible('.cena.ativa .reserva img'), 'sem WebGL: pote em imagem visível'); await b.close(); }
    { const { b, p } = await abrir({ viewport: { width: 1024, height: 640 } }, 'file://' + require('path').resolve(__dirname, '../index.html') + '?qualidade=leve'); ok(await p.waitForSelector('html.tem-3d', { timeout: 20000, state: 'attached' }).then(() => true, () => false), 'duplo clique no arquivo: 3D carrega'); console.log('   ', p.erros.join('\n    ')); await b.close(); }
  },
  async larguras() {
    for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [844, 390]]) {
      const { b, p } = await abrir({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const r = await p.evaluate(async () => { const T = [0, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.6, 6.3, 8.5], f = document.querySelector('.palco__fixo'), ruins = [];
        for (const t of T) { scrollTo({ top: t * f.offsetHeight, behavior: 'instant' }); await new Promise(r => setTimeout(r, 750)); await Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations < 9).map(a => a.finished.catch(() => {}))); document.querySelectorAll('.cena.ativa .cartao, .cena.ativa .cartao button, .cena.ativa .troca, .cena.ativa .botao, .topo *').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.top < -1)) ruins.push(e.className || e.tagName); });
          const topoB = document.querySelector('.topo').getBoundingClientRect().bottom, a = document.querySelector('.cena.ativa'), c = [...a.querySelectorAll('.cartao,.troca')].map(e => e.getBoundingClientRect()); c.forEach((x, i) => { if (x.top < topoB) ruins.push('cartão sob o topo'); c.slice(i + 1).forEach(y => { if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) ruins.push('cartões sobrepostos na cena ' + a.dataset.cena); }); }); }
        document.querySelectorAll('.palco__fixo,.loja,.final,.rodape').forEach(e => { if (Math.abs(e.getBoundingClientRect().width - document.documentElement.clientWidth) > 1) ruins.push('não ocupa a largura: ' + e.className); });
        return { sobra: document.documentElement.scrollWidth - innerWidth, ruins: [...new Set(ruins)] }; });
      ok(r.sobra <= 0 && !r.ruins.length && !p.erros.length, `${w}x${h}: sem rolagem lateral, controles visíveis ${r.sobra > 0 ? 'SOBRA ' + r.sobra : ''} ${r.ruins.join(', ')} ${p.erros.join('|')}`); await b.close();
    }
  },
};
(async () => { for (const g of so ? [so] : Object.keys(G)) { console.log(g); await G[g]().catch(e => ok(false, g + ': ' + e.message.split('\n').slice(0, 3).join(' '))); } process.exit(falhas ? 1 : 0); })();
