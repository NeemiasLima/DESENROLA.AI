// Gera assets/js. --observar recompila ao salvar e serve em http://localhost:5173 ; --servir só serve.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); process.chdir(raiz);
const op = { entryPoints: { app: 'src/main.js', cena3d: 'src/cena3d.js' }, bundle: true, minify: true, format: 'iife', target: 'es2021', outdir: 'assets/js', logLevel: 'info', legalComments: 'none' };
// Cópia embutida dos arquivos lidos pelo WebGL: usada apenas quando index.html é aberto com duplo clique (file://).
const pacote = {}; for (const f of fs.readdirSync('assets/modelos').filter(f => f.endsWith('.glb'))) pacote[`assets/modelos/${f}`] = fs.readFileSync(`assets/modelos/${f}`).toString('base64');
for (const f of fs.readdirSync('assets/img').filter(f => /^(modelo(-celular|-mapa)?|rotulo-\w+)\.webp$/.test(f)).map(f => f.replace('.webp', ''))) pacote[`assets/img/${f}.webp`] = fs.readFileSync(`assets/img/${f}.webp`).toString('base64');
fs.mkdirSync('assets/js', { recursive: true }); fs.writeFileSync('assets/js/modelos-offline.js', 'window.MODELOS_OFFLINE=' + JSON.stringify(pacote));
if (process.argv.length > 2) {
  const c = await esbuild.context(op); if (process.argv.includes('--observar')) await c.watch(); else await c.rebuild();
  const { port } = await c.serve({ servedir: '.', port: 5173 }); console.log(`Fio Livre em http://localhost:${port}`);
} else await esbuild.build(op);
