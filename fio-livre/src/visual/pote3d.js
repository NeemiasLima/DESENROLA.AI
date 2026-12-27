import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** Estúdio: painéis de luz que aparecem refletidos no plástico (faixa vertical, recorte e topo). */
export function ambienteEstudio(renderer) {
  const c = new THREE.Scene(); c.background = new THREE.Color(.34, .33, .35);
  const painel = (x, y, z, w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); c.add(m); };
  painel(-6, 1.5, 5.5, 1.7, 10, 7); painel(7, 1, 3.6, 1.2, 9, 5); painel(0, 8, 1, 9, 6, 2.6); painel(0, 2, -8, 14, 6, 1.1); painel(1.5, -8, 3, 10, 5, .55);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(c, .025).texture; g.dispose(); return t;
}

const loader = new GLTFLoader(), cache = new Map();
// Texturas por <img>: o caminho padrão usa fetch(blob:), que políticas de segurança restritas bloqueiam.
loader.register(parser => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: 'texturas-por-img' }; });
function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }); }

/** Carrega o GLB uma vez. Aberto direto do disco (file://), usa o pacote embutido, pois o navegador bloqueia fetch. */
function carregar(linha) {
  if (!cache.has(linha.id)) cache.set(linha.id, (async () => {
    if (location.protocol === 'file:') {
      await (window.__pacoteModelos ??= script('assets/js/modelos-offline.js'));
      const b = window.MODELOS_OFFLINE?.[linha.midia.modelo];
      if (b) return (await loader.parseAsync(Uint8Array.from(atob(b), ch => ch.charCodeAt(0)).buffer, '')).scene;
    }
    return (await loader.loadAsync(linha.midia.modelo)).scene;
  })());
  return cache.get(linha.id);
}

/** Pote centrado na origem, com altura 1. */
export async function criarPote(linha, anis = 8) {
  const cena = (await carregar(linha)).clone(true), eixo = new THREE.Group(), partes = {};
  cena.traverse(o => {
    const n = o.name.split('.')[0].replace(/_?\d+$/, ''); if (['corpo', 'tampa', 'rotulo', 'creme'].includes(n)) partes[n] = o;
    if (o.isMesh) { o.frustumCulled = false; if (o.material.map) { o.material.map.anisotropy = anis; } o.material.roughness = Math.max(.3, o.material.roughness); }
  });
  if (partes.creme) partes.creme.visible = false;
  const cx = new THREE.Box3().setFromObject(partes.corpo ?? cena); if (partes.tampa) cx.expandByObject(partes.tampa);
  const tam = cx.getSize(new THREE.Vector3()), meio = cx.getCenter(new THREE.Vector3());
  cena.position.sub(meio); eixo.add(cena); eixo.scale.setScalar(1 / tam.y);
  const raiz = new THREE.Group(); raiz.add(eixo);
  return { raiz, partes, proporcao: tam.x / tam.y, repousoTampa: partes.tampa?.position.clone() };
}

/** Sombra de contato: mancha suave no chão. */
let texSombra;
export function criarSombra() {
  if (!texSombra) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(40,0,24,.85)'); g.addColorStop(.45, 'rgba(40,0,24,.42)'); g.addColorStop(1, 'rgba(40,0,24,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); texSombra = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false })); m.renderOrder = -5; return m;
}

export function criarRenderer(canvas, dpr) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(dpr); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; return r;
}
