import * as THREE from 'three';
import { carregarGLB, criarPote, criarRenderer, criarSombra, ambienteEstudio } from './pote3d.js';
import { LEVE, criarRegulador } from './aparelho.js';
import { potesDe, produtoPorId } from '../dados/linhas.js';
import { criarCortina } from './mechas3d.js';

// Potes que cercam a modelo na abertura; os demais carregam logo depois, sem atrasar a entrada.
const DA_ABERTURA = ['brilho', 'nutricao', 'chocolate', 'morango'];

const FOV = 26, suave = (k, dt) => 1 - Math.exp(-k * dt), mistura = (a, b, t) => a + (b - a) * t;

/**
 * Canvas fixo do palco: fica entre as letras gigantes (atrás) e os textos (na frente).
 * Unidade da cena = 1 px no plano z=0, então as poses abaixo são frações da tela.
 */
export async function criarPalco(canvas, linhas, { reduzido }) {
  const r = criarRenderer(canvas, Math.min(devicePixelRatio, LEVE ? 1.5 : 2));
  const cena = new THREE.Scene(); cena.environment = ambienteEstudio(r);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 10, 12000);
  const luz = new THREE.DirectionalLight('#fff', 1.1); luz.position.set(-.6, .8, 1); cena.add(luz);
  const anis = Math.min(LEVE ? 4 : 8, r.capabilities.getMaxAnisotropy());
  const FIO = linhas.length + 1;
  const potes = linhas.map(l => ({ linha: l, id: l.id, raiz: null, s: { x: 0, y: 0, z: 0, a: 300, rx: 0, ry: 0, rz: 0 }, queda: 1, vq: 0, alvoQueda: 1, vez: 0 }));   // vez: 0 = destaque, 1 = segundo pote do kit
  const carregar = async p => { const m = await criarPote(p.linha, { anis }); p.sombra = criarSombra(); p.raiz = m.raiz; m.raiz.visible = p.sombra.visible = false; cena.add(p.sombra, p.raiz); };
  const retrato = innerWidth / innerHeight < .82;
  await Promise.all(potes.filter(p => DA_ABERTURA.slice(0, retrato ? 2 : 4).includes(p.id)).map(carregar));
  const cortina = criarCortina(LEVE ? 14 : 25, LEVE); cena.add(cortina.malha); cortina.malha.visible = false;

  // Molinhas que saltam de trás da modelo na abertura e caem
  const molas = new THREE.Group(); cena.add(molas);
  class Helice extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const a = t * Math.PI * 9; return v.set(Math.cos(a) * .16, t - .5, Math.sin(a) * .16); } }
  const gm = new THREE.TubeGeometry(new Helice(), LEVE ? 90 : 150, .055, LEVE ? 6 : 8);
  const mm = ['#f0107d', '#ffb800', '#4a1d14', '#7427d2', '#4a1d14'].map(c => LEVE ? new THREE.MeshStandardMaterial({ color: c, roughness: .2 }) : new THREE.MeshPhysicalMaterial({ color: c, roughness: .24, clearcoat: 1, clearcoatRoughness: .1 }));

  let presilha = null; carregarGLB('assets/modelos/presilha.glb').then(m => { presilha = m; }).catch(() => {});
  function soltar() {
    molas.clear(); const qt = LEVE ? 8 : alto ? 11 : 18; agir();
    for (let i = 0; i < qt; i++) {
      const f = i / (qt - 1) - .5, clipe = presilha && i % 3 === 1, m = clipe ? presilha.clone(true) : new THREE.Mesh(gm, mm[i % mm.length]);
      if (clipe) m.traverse(o => { if (o.isMesh) o.material = mm[[0, 1, 3][i % 3]]; });
      const peca = new THREE.Group(); peca.add(m); peca.scale.setScalar(H * (clipe ? .032 : .10 + .05 * ((i * 7) % 5) / 5)); peca.position.set(f * W * .22, -H * .05, H * .05); peca.rotation.set(i, i * 2, i);
      peca.userData = { vx: f * W * 1.15, vy: H * (1.05 + .4 * ((i * 3) % 5) / 5), g: 2.4 + (i % 4) * 1.4 }; molas.add(peca);
    }
  }

  let W = 1, H = 1, alto = false, atual = 0, prog = 0, fio = null, eleitos = [], tempo = 0, soltou = false; const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

  function medir() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; alto = W / H < .82;
    r.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(FOV * Math.PI / 360); cam.updateProjectionMatrix();
    if (alto) cortina.dispor(.02 * W, .62 * W, H * .66, H * .5 + 50, -H * .12); else cortina.dispor(-.07 * W, .60 * W, H, H * .5 + 70, -H * .16);
    potes.forEach((p, i) => Object.assign(p.s, pose(p, i)));
  }

  function pose(p, i) {
    const n = tempo * .8 + i * 1.7, v = reduzido ? 0 : 1;
    if (atual === 0) {
      const e = prog;           // 0..1 enquanto a abertura sai de cena
      const L = alto ? { brilho: [.315, -.262, .225, -.12, .4], nutricao: [-.335, -.275, .185, .16, .3], }
                     : { brilho: [.365, -.065, .46, -.13, .3], nutricao: [-.365, -.045, .42, .14, .3], chocolate: [-.268, -.30, .31, .22, -.8], morango: [.292, -.315, .33, -.20, -.8] };
      const [x, y, a, rz, z] = L[p.id] ?? [2, 0, .1, 0, 0], lado = Math.sign(x);
      return { x: x * W * (1 - e * .42) + mouse.sx * 14 * (1 + z), y: y * H + e * H * (.16 + .10 * lado) + Math.sin(n) * H * .009 * v, z: z * H * .12, a: a * H * (1 + e * .16),
        rx: .10 - e * .25, ry: -lado * .30 + e * lado * 1.5 + Math.sin(n * .7) * .10 * v + mouse.sx * .12, rz: rz * (1 - e * .6) + Math.sin(n * .9) * .014 * v };
    }
    if (atual < FIO) {
      const a = alto ? Math.min(.47 * H, W * .98) : Math.min(.71 * H, W * .60);
      return { x: alto ? 0 : W * .012, y: alto ? H * .045 : -H * .05, z: 0, a, rx: .07 + mouse.sy * .05, ry: mistura(-.42, .42, prog) + mouse.sx * .22 + Math.sin(n * .6) * .05 * v, rz: -.055 + Math.sin(n * .8) * .006 * v };
    }
    const a = alto ? Math.min(H * .32, W * .66) : Math.min(.52 * H, W * .36), base = alto ? -H * .5 + alturaPainel : -H * .5 + H * .115;
    if (p.vez) { const m = a * .84; return { x: (alto ? W * .22 : W * .175) - a * (alto ? .46 : .55), y: base + m / 2 + H * .012, z: -H * .05, a: m, rx: .05, ry: .28 + mouse.sx * .25 + Math.sin(n * .6) * .07 * v, rz: 0 }; }
    return { x: alto ? W * .22 : W * .175, y: base + a / 2, z: H * .06, a, rx: .05, ry: mouse.sx * .25 + Math.sin(n * .6) * .07 * v, rz: 0 };
  }
  let alturaPainel = 280;

  function quadro(dt) {
    dt = Math.min(dt, .05); tempo += dt;
    mouse.sx += (mouse.x - mouse.sx) * suave(5, dt); mouse.sy += (mouse.y - mouse.sy) * suave(5, dt);
    const k = reduzido ? 1 : suave(9, dt);
    potes.forEach((p, i) => {
      if (!p.raiz) return;
      const alvo = pose(p, i); for (const c in alvo) p.s[c] += (alvo[c] - p.s[c]) * k;
      let vis = atual === 0 || (atual < FIO && potes[atual - 1] === p), dy = 0;
      if (atual === FIO) {
        if (reduzido) p.queda = p.alvoQueda; else {
          p.vq += ((p.alvoQueda - p.queda) * 95 - p.vq * 13.5) * dt; p.queda += p.vq * dt;
          if (p.alvoQueda === 0 && p.queda < 0 && p.vq < 0) { p.queda = 0; p.vq *= -.28; }
        }
        vis = Math.abs(p.queda) < .97; dy = p.queda * H * .95;
      }
      p.raiz.visible = vis; const s = p.s;
      p.raiz.position.set(s.x, s.y + dy, s.z); p.raiz.scale.setScalar(s.a); p.raiz.rotation.set(s.rx, s.ry, s.rz + dy / H * .25);
      p.sombra.visible = vis && atual > 0 && dy > -2;
      if (p.sombra.visible) { const f = Math.max(0, 1 - Math.abs(dy) / (H * .4)); p.sombra.position.set(s.x, s.y - s.a * .485, s.z - s.a * .36); p.sombra.scale.set(s.a * 1.12, s.a * .16, 1); p.sombra.material.opacity = f; }
    });
    cortina.malha.visible = atual === FIO; if (atual === FIO && fio) { cortina.aplicar(fio.forma, reduzido ? 1 : suave(5.5, dt)); cortina.tempo(tempo, reduzido ? 0 : 1); }
    for (const m of molas.children) { const u = m.userData; u.vy -= H * 2.1 * dt; m.position.x += u.vx * dt; m.position.y += u.vy * dt; m.rotation.x += u.g * dt; m.rotation.z += u.g * .7 * dt; }
    if (molas.children.length && molas.children.every(m => m.position.y < -H)) molas.clear();
    molas.visible = atual === 0;
    r.render(cena, cam);
  }

  // laço: só desenha com o palco na tela e a aba ativa. No modo leve, cena parada cai para 30 quadros por segundo.
  let ligado = false, id = 0, ant = 0, acao = 0, pausado = false;
  function agir() { acao = performance.now(); }
  const regular = criarRegulador(r.getPixelRatio(), LEVE ? .85 : 1, v => { r.setPixelRatio(v); r.setSize(W, H, false); });
  const volta = t => {
    id = requestAnimationFrame(volta); if (document.hidden || pausado) { ant = t; return; }
    const ativo = t - acao < 1400; if (LEVE && t - ant < (ativo ? 14 : 30)) return;
    const dt = (t - ant) / 1000; ant = t; quadro(dt); if (ativo) regular(dt);
  };
  medir(); new ResizeObserver(medir).observe(canvas);
  await r.compileAsync(cena, cam).catch(() => {});
  potes.filter(p => !p.raiz).forEach(p => carregar(p).catch(e => console.info('Fio Livre: pote sem 3D', p.id, e?.message)));

  return {
    ligar(sim) { if (sim === ligado) return; ligado = sim; if (sim) { ant = performance.now(); id = requestAnimationFrame(volta); } else cancelAnimationFrame(id); },
    cena(i) {
      agir(); if (i === atual) return; atual = i;
      potes.forEach((p, j) => { Object.assign(p.s, pose(p, j)); if (!reduzido && i > 0 && i < FIO) { p.s.y -= H * .10; p.s.ry -= .9; p.s.a *= .92; } });
      if (i === FIO && fio) potes.forEach((p, j) => { p.vq = 0; p.queda = p.alvoQueda = eleitos.includes(p.id) ? 0 : 1; Object.assign(p.s, pose(p, j)); });
    },
    progresso(p) { if (p !== prog) agir(); prog = p; },
    /** Congela o desenho enquanto as mechas da transição cobrem a tela. */
    pausar(sim) { pausado = sim && LEVE; agir(); },
    fio(f) {
      agir();
      fio = f; eleitos = potesDe(produtoPorId(f.linha)).map(l => l.id);
      potes.forEach((p, j) => {
        const eleito = eleitos.includes(p.id), vez = Math.max(0, eleitos.indexOf(p.id));
        if (eleito && p.alvoQueda !== 0) { p.vez = vez; if (Math.abs(p.queda) >= .97 || p.queda < 0) { p.queda = 1; p.vq = 0; if (atual === FIO) Object.assign(p.s, pose(p, j)); } p.alvoQueda = 0; }
        else if (eleito) p.vez = vez;
        else if (p.alvoQueda === 0) p.alvoQueda = -1;
      });
    },
    painel(px) { alturaPainel = px + 8; },
    ponteiro(x, y) { if (!reduzido) { agir(); mouse.x = x; mouse.y = y; } },
    balancar() { if (!reduzido && atual === 0) soltar(); },
    /** Entrada: potes e molinhas saem de trás da modelo. */
    abrir() {
      if (reduzido || soltou) return; soltou = true;
      potes.forEach(p => Object.assign(p.s, { x: p.s.x * .15, y: -H * .12, a: p.s.a * .4, ry: p.s.ry + 3.5 * Math.sign(p.s.x) }));
      soltar();
    },
  };
}
