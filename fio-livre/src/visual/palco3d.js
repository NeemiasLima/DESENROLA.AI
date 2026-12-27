import * as THREE from 'three';
import { criarPote, criarRenderer, criarSombra, ambienteEstudio } from './pote3d.js';
import { criarCortina } from './mechas3d.js';

const FOV = 26, suave = (k, dt) => 1 - Math.exp(-k * dt), mistura = (a, b, t) => a + (b - a) * t;

/**
 * Canvas fixo do palco: fica entre as letras gigantes (atrás) e os textos (na frente).
 * Unidade da cena = 1 px no plano z=0, então as poses abaixo são frações da tela.
 */
export async function criarPalco(canvas, linhas, { reduzido }) {
  const celular = matchMedia('(max-width: 760px)').matches;
  const r = criarRenderer(canvas, Math.min(devicePixelRatio, celular ? 1.75 : 2));
  const cena = new THREE.Scene(); cena.environment = ambienteEstudio(r);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 10, 12000);
  const luz = new THREE.DirectionalLight('#fff', 1.1); luz.position.set(-.6, .8, 1); cena.add(luz);
  const anis = Math.min(8, r.capabilities.getMaxAnisotropy());
  const potes = await Promise.all(linhas.map(async l => {
    const p = await criarPote(l, anis), sombra = criarSombra(); cena.add(sombra, p.raiz);
    return { ...p, id: l.id, sombra, s: { x: 0, y: 0, z: 0, a: 300, rx: 0, ry: 0, rz: 0 }, queda: 1, vq: 0, alvoQueda: 1 };
  }));
  const cortina = criarCortina(celular ? 15 : 25, celular ? .75 : 1); cena.add(cortina.malha); cortina.malha.visible = false;

  // Molinhas que saltam de trás da modelo na abertura e caem
  const molas = new THREE.Group(); cena.add(molas);
  class Helice extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const a = t * Math.PI * 9; return v.set(Math.cos(a) * .16, t - .5, Math.sin(a) * .16); } }
  const gm = new THREE.TubeGeometry(new Helice(), 150, .055, 8);
  const mm = ['#f0107d', '#ffb800', '#4a1d14', '#7427d2', '#4a1d14'].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .24, clearcoat: 1, clearcoatRoughness: .1 }));

  let W = 1, H = 1, alto = false, atual = 0, prog = 0, fio = null, tempo = 0, soltou = false; const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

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
      const L = alto ? { brilho: [.27, -.225, .265, -.12, .4], nutricao: [-.29, -.245, .205, .16, .3], definicao: [-.8, .03, .15, .3, -1], power: [.8, .06, .15, -.3, -1] }
                     : { brilho: [.365, -.065, .46, -.13, .3], nutricao: [-.365, -.045, .42, .14, .3], definicao: [-.255, -.255, .31, .34, -1], power: [.262, -.29, .31, -.34, -1] };
      const [x, y, a, rz, z] = L[p.id], lado = Math.sign(x);
      return { x: x * W * (1 - e * .42) + mouse.sx * 14 * (1 + z), y: y * H + e * H * (.16 + .10 * lado) + Math.sin(n) * H * .009 * v, z: z * H * .12, a: a * H * (1 + e * .16),
        rx: .10 - e * .25, ry: -lado * .30 + e * lado * 1.5 + Math.sin(n * .7) * .10 * v + mouse.sx * .12, rz: rz * (1 - e * .6) + Math.sin(n * .9) * .014 * v };
    }
    if (atual <= 4) {
      const a = alto ? Math.min(.47 * H, W * .98) : Math.min(.71 * H, W * .60);
      return { x: alto ? 0 : W * .012, y: alto ? H * .045 : -H * .05, z: 0, a, rx: .07 + mouse.sy * .05, ry: mistura(-.42, .42, prog) + mouse.sx * .22 + Math.sin(n * .6) * .05 * v, rz: -.055 + Math.sin(n * .8) * .006 * v };
    }
    const a = alto ? Math.min(H * .32, W * .66) : Math.min(.52 * H, W * .36), base = alto ? -H * .5 + alturaPainel : -H * .5 + H * .115;
    return { x: alto ? W * .22 : W * .175, y: base + a / 2, z: H * .06, a, rx: .05, ry: mouse.sx * .25 + Math.sin(n * .6) * .07 * v, rz: 0 };
  }
  let alturaPainel = 280;

  function quadro(dt) {
    dt = Math.min(dt, .05); tempo += dt;
    mouse.sx += (mouse.x - mouse.sx) * suave(5, dt); mouse.sy += (mouse.y - mouse.sy) * suave(5, dt);
    const k = reduzido ? 1 : suave(9, dt);
    potes.forEach((p, i) => {
      const alvo = pose(p, i); for (const c in alvo) p.s[c] += (alvo[c] - p.s[c]) * k;
      let vis = atual === 0 || (atual <= 4 && potes[atual - 1] === p), dy = 0;
      if (atual === 5) {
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
    cortina.malha.visible = atual === 5; if (atual === 5 && fio) { cortina.aplicar(fio.forma, reduzido ? 1 : suave(5.5, dt)); cortina.tempo(tempo, reduzido ? 0 : 1); }
    for (const m of molas.children) { const u = m.userData; u.vy -= H * 2.1 * dt; m.position.x += u.vx * dt; m.position.y += u.vy * dt; m.rotation.x += u.g * dt; m.rotation.z += u.g * .7 * dt; }
    if (molas.children.length && molas.children.every(m => m.position.y < -H)) molas.clear();
    molas.visible = atual === 0;
    r.render(cena, cam);
  }

  // laço: só desenha com o palco na tela e a aba ativa
  let ligado = false, id = 0, ant = 0;
  const volta = t => { id = requestAnimationFrame(volta); const dt = (t - ant) / 1000; ant = t; if (!document.hidden) quadro(dt); };
  medir(); new ResizeObserver(medir).observe(canvas);
  await r.compileAsync(cena, cam).catch(() => {});

  return {
    ligar(sim) { if (sim === ligado) return; ligado = sim; if (sim) { ant = performance.now(); id = requestAnimationFrame(volta); } else cancelAnimationFrame(id); },
    cena(i) {
      if (i === atual) return; atual = i;
      potes.forEach((p, j) => { Object.assign(p.s, pose(p, j)); if (!reduzido && i > 0 && i <= 4) { p.s.y -= H * .10; p.s.ry -= .9; p.s.a *= .92; } });
      if (i === 5 && fio) potes.forEach(p => { p.vq = 0; p.queda = p.alvoQueda = p.id === fio.linha ? 0 : 1; });
    },
    progresso(p) { prog = p; },
    fio(f) {
      fio = f; potes.forEach(p => {
        const eleito = p.id === f.linha;
        if (eleito && p.alvoQueda !== 0) { if (Math.abs(p.queda) >= .97 || p.queda < 0) { p.queda = 1; p.vq = 0; } p.alvoQueda = 0; }
        else if (!eleito && p.alvoQueda === 0) p.alvoQueda = -1;
      });
    },
    painel(px) { alturaPainel = px + 8; },
    ponteiro(x, y) { if (!reduzido) { mouse.x = x; mouse.y = y; } },
    /** Entrada: potes e molinhas saem de trás da modelo. */
    abrir() {
      if (reduzido || soltou) return; soltou = true;
      potes.forEach(p => Object.assign(p.s, { x: p.s.x * .15, y: -H * .12, a: p.s.a * .4, ry: p.s.ry + 3.5 * Math.sign(p.s.x) }));
      for (let i = 0; i < (alto ? 9 : 15); i++) {
        const m = new THREE.Mesh(gm, mm[i % mm.length]), f = i / 14 - .5; m.scale.setScalar(H * (.10 + .05 * ((i * 7) % 5) / 5)); m.position.set(f * W * .22, -H * .05, H * .05);
        m.userData = { vx: f * W * 1.15, vy: H * (1.05 + .4 * ((i * 3) % 5) / 5), g: 3 + (i % 4) * 1.6 }; molas.add(m);
      }
    },
  };
}
