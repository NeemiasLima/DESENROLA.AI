import * as THREE from 'three';
import { potesDe } from '../dados/linhas.js';
import { LEVE, criarRegulador } from './aparelho.js';
import { criarPote, criarRenderer, criarSombra, ambienteEstudio } from './pote3d.js';

/** Visualizador da compra: gira ao arrastar ou pelas setas e abre a tampa. */
export function criarVisualizador(canvas, { reduzido }) {
  const r = criarRenderer(canvas, Math.min(devicePixelRatio, LEVE ? 1.5 : 2)), cena = new THREE.Scene(); cena.environment = ambienteEstudio(r);
  const luz = new THREE.DirectionalLight('#fff', 1.1); luz.position.set(-.6, .8, 1); cena.add(luz);
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 50), prontos = new Map();
  let atual = null, pedido = 0, giro = -.35, alvo = -.35, abre = 0, abrir = false, pega = null, ligado = false, id = 0, ant = 0, t = 0;
  const medir = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(medir).observe(canvas); medir();
  const regular = criarRegulador(r.getPixelRatio(), .9, v => { r.setPixelRatio(v); medir(); });
  function quadro(agora) {
    id = requestAnimationFrame(quadro);
    const parado = !pega && Math.abs(alvo - giro) < .01 && Math.abs((abrir ? 1 : 0) - abre) < .01; if (LEVE && agora - ant < (parado ? 30 : 14)) return;
    if (!parado) regular((agora - ant) / 1000); const dt = Math.min(.05, (agora - ant) / 1000); ant = agora; if (document.hidden || !atual) return; t += dt;
    const k = reduzido ? 1 : 1 - Math.exp(-7 * dt); giro += (alvo - giro) * k; abre += ((abrir ? 1 : 0) - abre) * (reduzido ? 1 : 1 - Math.exp(-4.5 * dt));
    const kit = atual.length > 1, dist = Math.max(3.15, (kit ? 3.7 : cam.aspect < 1 ? 3.05 : 2.6) / Math.min(1, cam.aspect * 1.05)) + abre * 1.0;
    cam.position.set(0, .22 + abre * .62, dist); cam.lookAt(0, -.07 + abre * .22, 0);
    atual.forEach(({ raiz, partes, repousoTampa, sombra }, i) => {
      const dir = kit && !i ? -1 : 1, x = kit ? dir * .37 : 0, z = kit && !i ? -.16 : 0;
      raiz.position.set(x, 0, z); raiz.rotation.set(0, giro + (kit ? dir * -.12 : 0) + (reduzido ? 0 : Math.sin(t * .7 + i) * .05), 0);
      if (partes.creme) { const s = 1 + .5 * Math.min(1, abre * 1.6); partes.creme.visible = abre > .02; partes.creme.scale.y = s; partes.creme.position.y = 2.5 * (1 - s); }
      if (partes.tampa) {   // sobe reta e só depois vai para o lado, sempre em relação à câmera
        const sobe = Math.min(1, abre * 1.8), lado = Math.max(0, (abre - .3) / .7) * dir * (kit ? .55 : 1), g = raiz.rotation.y;
        partes.tampa.position.copy(repousoTampa); partes.tampa.position.y += sobe * 1.25; partes.tampa.position.x += lado * 1.15 * Math.cos(g); partes.tampa.position.z += lado * 1.15 * Math.sin(g); partes.tampa.rotation.set(0, abre * 3.2, -lado * .55);
      }
      sombra.position.set(x, -.502, z); sombra.rotation.x = -Math.PI / 2; sombra.scale.set(1.15, 1.15, 1);
    });
    r.render(cena, cam);
  }
  canvas.addEventListener('pointerdown', e => { pega = { x: e.clientX, a: alvo }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (pega) alvo = pega.a + (e.clientX - pega.x) * .011; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { pega = null; });
  return {
    async linha(l) {
      const meu = ++pedido;
      if (!prontos.has(l.id)) prontos.set(l.id, Promise.all(potesDe(l).map(async p => ({ ...await criarPote(p, { creme: true }), sombra: criarSombra() }))));
      const novos = await prontos.get(l.id); if (meu !== pedido) return;
      atual?.forEach(p => cena.remove(p.raiz, p.sombra)); atual = novos; novos.forEach(p => cena.add(p.raiz, p.sombra)); if (!reduzido) giro = alvo - 2.4; abre = 0;
    },
    girar(d) { alvo += d; }, abrir(sim) { abrir = sim; },
    ligar(sim) { if (sim === ligado) return; ligado = sim; if (sim) { ant = performance.now(); id = requestAnimationFrame(quadro); } else cancelAnimationFrame(id); },
  };
}
