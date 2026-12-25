import {
  ACESFilmicToneMapping, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry,
  LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, Scene, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Bola de gomos: cada ponto da esfera recebe a cor do gomo mais próximo. */
function bola(raio: number) {
  const base = new IcosahedronGeometry(1, 0).getAttribute("position");
  const cantos: Vector3[] = [];
  const faces: Vector3[] = [];
  for (let i = 0; i < base.count; i += 3) {
    const tri = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(base, i + k).normalize());
    for (const v of tri) if (!cantos.some((c) => c.distanceTo(v) < 0.01)) cantos.push(v);
    faces.push(tri[0].clone().add(tri[1]).add(tri[2]).normalize());
  }
  const geometria = new IcosahedronGeometry(raio, 48);
  const pontos = geometria.getAttribute("position");
  const cores = new Float32Array(pontos.count * 3);
  const preto = new Color("#111111");
  const branco = new Color("#f4f4f4");
  const p = new Vector3();
  for (let i = 0; i < pontos.count; i++) {
    p.fromBufferAttribute(pontos, i).normalize();
    // Os pentágonos são menores que os hexágonos: daí a folga de 0,06.
    const gomos = [...cantos.map((c) => ({ d: p.angleTo(c) + 0.06, escuro: true })), ...faces.map((f) => ({ d: p.angleTo(f), escuro: false }))].sort((a, b) => a.d - b.d);
    const costura = gomos[1].d - gomos[0].d < 0.022;
    (gomos[0].escuro || costura ? preto : branco).toArray(cores, i * 3);
  }
  geometria.setAttribute("color", new Float32BufferAttribute(cores, 3));
  return new Mesh(geometria, new MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }));
}

export function montarTaca(alvo: HTMLElement, ritmo: () => number): () => void {
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tela = new WebGLRenderer({ antialias: true, alpha: true });
  tela.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  tela.setSize(alvo.clientWidth, alvo.clientHeight);
  tela.toneMapping = ACESFilmicToneMapping;
  alvo.append(tela.domElement);

  const cena = new Scene();
  const gerador = new PMREMGenerator(tela);
  cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  gerador.dispose();
  const luz = new DirectionalLight("#ffffff", 2.4);
  luz.position.set(2, 4, 3);
  cena.add(luz);

  const ouro = new MeshPhysicalMaterial({ color: "#f5c400", metalness: 1, roughness: 0.2, clearcoat: 0.6, side: DoubleSide });
  const pedra = new MeshStandardMaterial({ color: "#161616", roughness: 0.35, metalness: 0.3 });
  const torno = (pontos: [number, number][], material: MeshStandardMaterial) => new Mesh(new LatheGeometry(pontos.map(([r, y]) => new Vector2(r, y)), 72), material);

  const taca = new Group();
  taca.add(torno([[0, 0], [0.7, 0], [0.7, 0.3], [0.62, 0.36], [0, 0.36]], pedra));
  taca.add(torno([[0.55, 0.36], [0.52, 0.44], [0.26, 0.54], [0.15, 0.74], [0.12, 0.98], [0.2, 1.08], [0.13, 1.18], [0.22, 1.34], [0.5, 1.6], [0.68, 1.98], [0.74, 2.36], [0.78, 2.4], [0.7, 2.38], [0.62, 2.02], [0.44, 1.68], [0, 1.5]], ouro));
  for (const lado of [-1, 1]) {
    const curva = new CatmullRomCurve3([[0.3, 1.42], [0.78, 1.38], [1.12, 1.76], [1.06, 2.16], [0.72, 2.2]].map(([x, y]) => new Vector3(x * lado, y, 0)));
    taca.add(new Mesh(new TubeGeometry(curva, 48, 0.052, 14), ouro));
  }
  const esfera = bola(0.52);
  esfera.position.y = 2.52;
  taca.add(esfera);
  cena.add(taca);

  const camera = new PerspectiveCamera(30, alvo.clientWidth / alvo.clientHeight, 0.1, 30);
  camera.position.set(0, 2.1, 7.1);
  camera.lookAt(0, 1.5, 0);

  let quadro = 0;
  let antes = performance.now();
  let visivel = true;
  const desenhar = (agora: number) => {
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    taca.rotation.y += dt * 0.55 * ritmo();
    esfera.rotation.y -= dt * 0.9 * ritmo();
    tela.render(cena, camera);
    quadro = visivel ? requestAnimationFrame(desenhar) : 0;
  };
  const vigia = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !quadro && !calmo) {
      antes = performance.now();
      quadro = requestAnimationFrame(desenhar);
    }
  });
  if (calmo) {
    taca.rotation.y = 0.5;
    tela.render(cena, camera);
  } else {
    vigia.observe(alvo);
  }

  return () => {
    vigia.disconnect();
    cancelAnimationFrame(quadro);
    cena.traverse((o) => o instanceof Mesh && o.geometry.dispose());
    ouro.dispose();
    pedra.dispose();
    cena.environment?.dispose();
    tela.dispose();
    tela.domElement.remove();
  };
}
