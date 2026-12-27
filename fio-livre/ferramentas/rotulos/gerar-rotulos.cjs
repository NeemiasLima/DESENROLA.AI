// Desenha os rótulos (arte própria) e salva PNG 3072x954 para a textura dos potes.
// uso: node gerar-rotulos.cjs <pasta-de-saida>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const saida = path.resolve(process.argv[2] || '.');
const fonte = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../../assets/fontes', f)).toString('base64');
const LINHAS = [
  { id: 'power',     nome: ['Hidratação', 'Power'],  frase: ['Cachos definidos', 'o dia todo'],        base: '#e4006d', claro: '#ff4fa3', fundo: '#b80058', logo: '#fff6ea', texto: '#fff6ea', extra: '#ffcf24' },
  { id: 'nutricao',  nome: ['Nutrição', 'Intensa'],  frase: ['Cachos mais fortes', 'e saudáveis'],     base: '#ffc414', claro: '#ffdf62', fundo: '#f59a00', logo: '#d3073f', texto: '#7c0b33', extra: '#ff4fa3' },
  { id: 'brilho',    nome: ['Brilho', 'Extremo'],    frase: ['Cabelos radiantes', 'e sem frizz'],      base: '#6a1fc4', claro: '#9a55ee', fundo: '#4a0f98', logo: '#fff6ea', texto: '#fff6ea', extra: '#ff4fa3' },
  { id: 'definicao', nome: ['Definição', 'Total'],   frase: ['Cachos definidos', 'por mais tempo'],    base: '#cf0b2f', claro: '#f5475c', fundo: '#97031f', logo: '#fff6ea', texto: '#fff6ea', extra: '#ffcf24' },
  { id: 'chocolate', nome: ['Banho de', 'Chocolate'], frase: ['Cachos macios', 'e cheios de brilho'],  base: '#5b2a17', claro: '#8d4a2b', fundo: '#3b180c', logo: '#fff6ea', texto: '#fff6ea', extra: '#ffb45c' },
  { id: 'morango',   nome: ['Beijo de', 'Morango'],   frase: ['Cachos leves', 'e soltinhos'],          base: '#ff8fab', claro: '#ffc0cf', fundo: '#f7567c', logo: '#c4062f', texto: '#8a0528', extra: '#4f9a24', pilula: '#fff6ea' },
  { id: 'coco',      nome: ['Brisa de', 'Coco'],      frase: ['Cachos leves', 'com movimento'],        base: '#fffaf0', claro: '#c4edf7', fundo: '#57cbe6', logo: '#0f8fb3', texto: '#5a2e16', extra: '#8a4b22', pilula: '#fff6ea' },
  { id: 'abacate',   nome: ['Toque de', 'Abacate'],   frase: ['Cachos nutridos', 'e encorpados'],      base: '#4f8f22', claro: '#a8d15a', fundo: '#2f6414', logo: '#fff6ea', texto: '#fff6ea', extra: '#ffcf24' },
];
const W = 3072, H = 954;
// mecha ilustrada: fios paralelos ondulando juntos e afinando na ponta
function cacho(x, y, alt, raio, voltas, cor, fios = 7, esp = 8, gira = 0) {
  let s = '';
  for (let f = 0; f < fios; f++) {
    const d = [], u = f / (fios - 1) - .5, fim = 1 - .16 * Math.abs(Math.sin(f * 2.4));
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * fim, a = t * voltas * Math.PI * 2, larg = 118 * Math.min(1, (1 - t) * 2.2 + .12);
      d.push(`${(Math.sin(a) * raio + u * larg).toFixed(1)},${(t * alt + u * 26 * Math.cos(a)).toFixed(1)}`);
    }
    s += `<polyline points="${d.join(' ')}" fill="none" stroke="${cor}" stroke-width="${esp}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${gira})">${s}</g>`;
}
// mancha orgânica fechada
function mancha(cx, cy, rx, ry, seed, cor, op = 1) {
  const n = 7, p = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + .2 * Math.sin(seed * 7.3 + i * 2.6); p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  let d = ''; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    if (!i) d += `M${b}`; d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`; }
  return `<path d="${d}Z" fill="${cor}" opacity="${op}"/>`;
}
const svg = L => {
  const m = W / 2, t = (x, y, s, c, txt, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="middle" ${o}>${txt}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><style>@font-face{font-family:L;src:url(${fonte('lilita-one.woff2')})}@font-face{font-family:R;src:url(${fonte('rubik.woff2')});font-weight:300 900}text{font-family:L}.r{font-family:R;font-weight:600}</style></defs>
  <rect width="${W}" height="${H}" fill="${L.base}"/>
  ${mancha(m - 640, 160, 330, 300, 1, L.claro)}${mancha(m + 650, 700, 340, 330, 2, L.claro)}
  ${mancha(m - 560, 830, 300, 220, 3, L.fundo)}${mancha(m + 560, 90, 280, 200, 4, L.fundo)}
  ${mancha(180, 480, 300, 520, 5, L.fundo)}${mancha(W - 180, 480, 300, 520, 6, L.fundo)}
  ${mancha(m, 470, 455, 520, 8, L.fundo, .5)}${mancha(m, 460, 420, 490, 8, L.base)}
  ${cacho(m - 590, 40, 880, 44, 3.2, L.extra, 7, 9, 3)}${cacho(m - 760, -30, 900, 44, 3.2, L.claro, 7, 9, 3)}
  ${cacho(m + 620, 40, 880, 44, 3.2, L.extra, 7, 9, -3)}${cacho(m + 790, -30, 900, 44, 3.2, L.claro, 7, 9, -3)}
  <circle cx="${m - 395}" cy="250" r="26" fill="${L.extra}"/><circle cx="${m - 352}" cy="190" r="13" fill="${L.extra}"/>
  <circle cx="${m + 390}" cy="640" r="20" fill="${L.extra}"/>
  <g transform="translate(${m} 285) rotate(-7)" stroke="${L.fundo}" stroke-opacity=".0">
    ${t(18, -40, 236, L.logo, 'Fio')}${t(0, 142, 268, L.logo, 'Livre')}
    <path d="M-262 182 q130 -34 268 -8" fill="none" stroke="${L.extra}" stroke-opacity="1" stroke-width="17" stroke-linecap="round"/>
  </g>
  ${t(m, 580, 104, L.texto, L.nome[0])}${t(m, 676, 104, L.texto, L.nome[1])}
  <rect x="${m - 196}" y="706" width="392" height="58" rx="29" fill="${L.extra}"/>
  ${t(m, 747, 38, L.pilula ?? (L.id === 'nutricao' ? '#fff6ea' : '#5a0a2c'), 'Creme de pentear')}
  ${t(m, 816, 40, L.texto, L.frase[0], 'class="r"')}${t(m, 864, 40, L.texto, L.frase[1], 'class="r"')}
  ${t(m + 330, 850, 84, L.texto, '1kg')}
  <g transform="translate(${W - 480} 0)">
    <rect x="60" y="150" width="800" height="654" rx="60" fill="${L.fundo}" transform="translate(-250 0)"/>
    <g fill="#fff6ea">${['Modo de usar', '', 'Com o cabelo úmido, espalhe', 'mecha por mecha, do meio', 'às pontas. Não enxágue.', '', 'Seu fio, seu jeito.'].map((l, i) => `<text x="-140" y="${250 + i * 74}" font-size="${i ? 38 : 66}" ${i && i < 6 ? 'class="r"' : ''}>${l}</text>`).join('')}</g>
  </g></svg>`;
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  for (const L of LINHAS) {
    await p.setContent(`<body style="margin:0">${svg(L)}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(saida, `rotulo-${L.id}.png`) });
  }
  await b.close();
})();
