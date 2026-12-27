import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { embutido, imagem } from './recurso.js';
import { LEVE } from './aparelho.js';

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

/** Carrega um GLB uma vez e devolve sua cena. */
export function carregarGLB(caminho) {
  if (!cache.has(caminho)) cache.set(caminho, embutido(caminho).then(async b => (b ? await loader.parseAsync(b.buffer, '') : await loader.loadAsync(caminho)).scene));
  return cache.get(caminho);
}

const rotulos = new Map();
function rotulo(caminho, anis) {
  if (!rotulos.has(caminho)) rotulos.set(caminho, imagem(caminho).then(i => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = anis; t.needsUpdate = true; return t; }));
  return rotulos.get(caminho);
}
/** Plástico: no modo leve, sem a camada extra de verniz, que dobra o custo por pixel. */
const plastico = (cor, rug, map = null) => LEVE ? new THREE.MeshStandardMaterial({ color: cor, map, roughness: rug * .72 }) : new THREE.MeshPhysicalMaterial({ color: cor, map, roughness: rug, clearcoat: .7, clearcoatRoughness: .06 });

/** Pote centrado na origem, com altura 1. `creme` só é carregado onde o pote abre. */
export async function criarPote(linha, { anis = 8, creme = false } = {}) {
  const { modelo, rotulo: arte } = linha.midia, eixo = new THREE.Group(), partes = {};
  const [molde, textura, monte] = await Promise.all([carregarGLB(modelo ?? 'assets/modelos/pote.glb'), modelo ? null : rotulo(arte, anis), creme && !modelo ? carregarGLB('assets/modelos/creme.glb') : null]);
  const cena = molde.clone(true); if (monte) cena.add(...monte.clone(true).children);
  cena.traverse(o => { const n = o.name.split('.')[0].replace(/_?\d+$/, ''); if (['corpo', 'tampa', 'rotulo', 'creme'].includes(n) && !partes[n]) partes[n] = o; });
  if (!modelo) {
    const c = linha.cores, pinta = (n, m) => partes[n]?.traverse(o => { if (o.isMesh) o.material = m; });
    pinta('corpo', plastico(c.pote, .3)); pinta('tampa', plastico(c.tampa, .3)); pinta('rotulo', plastico('#fff', .34, textura)); pinta('creme', plastico(c.pote, .34));
  }
  cena.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o.material.map) o.material.map.anisotropy = anis; } });
  // cada parte ganha um eixo próprio na origem do pote: a escala da compactação fica no nó de dentro
  for (const n in partes) { const g = new THREE.Group(); partes[n].parent.add(g); g.add(partes[n]); partes[n] = g; }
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
