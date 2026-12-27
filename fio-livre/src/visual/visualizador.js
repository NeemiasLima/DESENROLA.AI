import * as THREE from 'three';
import { criarPote, criarRenderer, criarSombra, ambienteEstudio } from './pote3d.js';

/** Visualizador da compra: gira ao arrastar ou pelas setas e abre a tampa. */
export function criarVisualizador(canvas, { reduzido }) {
  const r = criarRenderer(canvas, Math.min(devicePixelRatio, 2)), cena = new THREE.Scene(); cena.environment = ambienteEstudio(r);
  const luz = new THREE.DirectionalLight('#fff', 1.1); luz.position.set(-.6, .8, 1); cena.add(luz);
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 50), sombra = criarSombra(), prontos = new Map(); cena.add(sombra);
  let atual = null, pedido = 0, giro = -.35, alvo = -.35, abre = 0, abrir = false, pega = null, ligado = false, id = 0, ant = 0, t = 0;
  const medir = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(medir).observe(canvas); medir();
  function quadro(agora) {
    id = requestAnimationFrame(quadro); const dt = Math.min(.05, (agora - ant) / 1000); ant = agora; if (document.hidden || !atual) return; t += dt;
    const k = reduzido ? 1 : 1 - Math.exp(-7 * dt); giro += (alvo - giro) * k; abre += ((abrir ? 1 : 0) - abre) * (reduzido ? 1 : 1 - Math.exp(-4.5 * dt));
    const { raiz, partes, repousoTampa } = atual, dist = Math.max(3.15, 2.6 / Math.min(1, cam.aspect * 1.05)) + abre * 1.0;
    cam.position.set(0, .22 + abre * .62, dist); cam.lookAt(0, -.07 + abre * .22, 0);
    raiz.rotation.y = giro + (reduzido ? 0 : Math.sin(t * .7) * .05); raiz.rotation.x = 0;
    if (partes.creme) { const s = 1 + .5 * Math.min(1, abre * 1.6); partes.creme.visible = abre > .02; partes.creme.scale.y = s; partes.creme.position.y = 2.5 * (1 - s); }
    if (partes.tampa) { const e = abre, sobe = Math.min(1, e * 1.8), lado = Math.max(0, (e - .3) / .7); partes.tampa.position.copy(repousoTampa); partes.tampa.position.y += sobe * 1.25; partes.tampa.position.x += lado * 1.15; partes.tampa.rotation.set(0, e * 3.2, -lado * .55); }
    sombra.position.set(0, -.502, 0); sombra.rotation.x = -Math.PI / 2; sombra.scale.set(1.15, 1.15, 1);
    r.render(cena, cam);
  }
  canvas.addEventListener('pointerdown', e => { pega = { x: e.clientX, a: alvo }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (pega) alvo = pega.a + (e.clientX - pega.x) * .011; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { pega = null; });
  return {
    async linha(l) {
      const meu = ++pedido; if (!prontos.has(l.id)) prontos.set(l.id, criarPote(l)); const p = await prontos.get(l.id); if (meu !== pedido) return;
      if (atual) cena.remove(atual.raiz); atual = p; cena.add(p.raiz); if (!reduzido) { giro = alvo - 2.4; } abre = 0;
    },
    girar(d) { alvo += d; }, abrir(sim) { abrir = sim; },
    ligar(sim) { if (sim === ligado) return; ligado = sim; if (sim) { ant = performance.now(); id = requestAnimationFrame(quadro); } else cancelAnimationFrame(id); },
  };
}
