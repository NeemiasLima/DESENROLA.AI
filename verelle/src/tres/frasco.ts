import {
  Color, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial,
  Vector3, Vector4, type BufferGeometry, type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { PerfumeId } from "../dados/catalogo";
import { VIDRO_FRAG, VIDRO_VERT } from "./glsl";
import { acabamento, molde, type UniLuz } from "./luzes";

const METAIS: Record<string, { cor: [number, number, number]; metal: number; rough: number }> = {
  ouro: { cor: [0.93, 0.64, 0.32], metal: 1, rough: 0.2 },
  rose: { cor: [0.86, 0.5, 0.38], metal: 1, rough: 0.2 },
  preto: { cor: [0.012, 0.012, 0.014], metal: 0, rough: 0.16 },
  madeira: { cor: [0.30, 0.135, 0.055], metal: 0, rough: 0.46 },
  perola: { cor: [0.88, 0.78, 0.73], metal: 0, rough: 0.2 },
};

const loader = new GLTFLoader();
const cache = new Map<PerfumeId, Promise<Map<string, BufferGeometry>>>();

/** Algumas hospedagens não entregam .glb a visitantes: a segunda via é o mesmo arquivo em base64. */
async function baixar(id: string): Promise<ArrayBuffer> {
  const base = `${import.meta.env.BASE_URL}modelos/${id}`;
  try {
    const r = await fetch(`${base}.glb`);
    const b = r.ok ? await r.arrayBuffer() : null;
    if (b && new TextDecoder().decode(b.slice(0, 4)) === "glTF") return b;
  } catch { /* tenta a segunda via */ }
  const r = await fetch(`${base}.json`);
  if (!r.ok) throw new Error(`Modelo indisponível: ${id}`);
  const { glb } = (await r.json()) as { glb: string };
  return Uint8Array.from(atob(glb), (c) => c.charCodeAt(0)).buffer;
}

/** Malha única de um GLB avulso (a pétala do hero). */
export async function carregarMalha(id: string): Promise<BufferGeometry> {
  const g = await loader.parseAsync(await baixar(id), "");
  let geo: BufferGeometry | null = null;
  g.scene.traverse((o) => { if (o instanceof Mesh) geo = o.geometry as BufferGeometry; });
  if (!geo) throw new Error(`GLB vazio: ${id}`);
  return geo;
}

/** Baixa o GLB modelado no estúdio e devolve as malhas por nome. */
export function carregar(id: PerfumeId) {
  let p = cache.get(id);
  if (!p) {
    p = baixar(id).then((b) => loader.parseAsync(b, "")).then((g) => {
      const m = new Map<string, BufferGeometry>();
      g.scene.traverse((o) => { if (o instanceof Mesh) m.set(o.name, o.geometry as BufferGeometry); });
      return m;
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}

/** Escovado vertical: micro-riscos na normal, que somem antes de virar serrilhado. */
function escovar(m: MeshPhysicalMaterial) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vObj;
      float r1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(fract(sin(i*91.7)*4375.5),fract(sin((i+1.)*91.7)*4375.5),f); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float e=(vObj.x+vObj.z*1.37)*430.; float a=1.-smoothstep(.3,1.1,fwidth(e));
        float r=r1(e)+.5*r1(e*2.7)-.75;
        normal=normalize(normal+vec3(r*.055*a,0.,0.)); }`);
  };
}

/** Veio de madeira: ruído esticado na horizontal, dentro da cor. */
function veios(m: MeshPhysicalMaterial) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vObj;
      float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 q=vObj*vec3(3.,26.,24.); q.y+=1.6*n3(vObj*vec3(3.,5.,5.));
        float v=.55*n3(q)+.28*n3(q*2.3+4.)+.17*n3(q*vec3(3.,6.,6.));
        diffuseColor.rgb*=mix(vec3(.16,.13,.12),vec3(1.7,1.75,1.8),smoothstep(.30,.72,v)); }`);
  };
}

const planos = (l: number[][]) => l.map((p) => new Vector4(p[0], p[1], p[2], p[3]));

export class Frasco {
  readonly grupo = new Group();
  /** centro do corpo acima do piso */
  readonly base: number;
  readonly altura: number;
  private vidro: ShaderMaterial;
  private corpo: Mesh;
  private descartaveis: { dispose(): void }[] = [];
  private nivel = new Vector4(0, 1, 0, 0);
  private inclina = new Vector3();
  private vel = new Vector3();
  private antes = { rot: 0, x: 0 };

  constructor(readonly id: PerfumeId, geos: Map<string, BufferGeometry>, luz: UniLuz, ambiente: Texture, rebotes: number, amostras: number) {
    const a = acabamento(id), m = molde(id);
    const disco = m.forma === "disco";
    const h = m.corpo[1];
    this.base = disco ? m.externo[0][3] : h;
    const ombro = disco ? Math.sqrt(m.raio! ** 2 - 0.13 ** 2) : h;
    this.altura = this.base + ombro + m.tampa.h + 0.1;

    const ponta = -Math.min(...m.cavidade.filter((p) => p[1] < -0.3).map((p) => p[3] / -p[1])) + 0.06;
    const verso = new Color(a.rotulo);
    const claro = verso.g > 0.4;
    this.vidro = new ShaderMaterial({
      vertexShader: VIDRO_VERT, fragmentShader: VIDRO_FRAG,
      defines: { NE: m.externo.length, NC: m.cavidade.length, REBOTES: rebotes, AMOSTRAS: amostras, ...(disco ? { DISCO: 1 } : {}) },
      uniforms: {
        ...luz,
        uExt: { value: planos(m.externo) }, uCav: { value: planos(m.cavidade) },
        uRaioExt: { value: m.raio ?? 1 }, uRaioCav: { value: m.raioCavidade ?? 1 }, uBisel: { value: m.bisel },
        uAbsL: { value: new Vector3(...a.liquido) }, uAbsV: { value: new Vector3(...a.vidro) },
        uNivel: { value: this.nivel },
        uRotulo: { value: new Vector4(m.rotulo.w, m.rotulo.h, m.rotulo.y, m.corpo[2]) },
        uRotuloVerso: { value: new Vector3(verso.r, verso.g, verso.b).addScalar(0.02) },
        uTopo: { value: new Vector4(ombro, 0.17, ponta, 1) },
        uMundo: { value: new Matrix4() }, uInv: { value: new Matrix4() },
      },
    });
    this.nivel.w = m.nivel;
    this.grupo.rotation.order = "ZXY";

    const metal = (nome: string) => {
      const x = METAIS[nome];
      const m = new MeshPhysicalMaterial({
        color: new Color().setRGB(...x.cor), metalness: x.metal, roughness: x.rough,
        clearcoat: nome === "preto" ? 1 : 0, clearcoatRoughness: 0.05, envMap: ambiente, envMapIntensity: 1.15,
      });
      if (x.metal) escovar(m);
      if (nome === "madeira") { m.clearcoat = 0.35; m.clearcoatRoughness = 0.3; m.envMapIntensity = 1.7; veios(m); }
      if (nome === "perola") { m.clearcoat = 1; m.iridescence = 0.8; m.iridescenceIOR = 1.45; m.envMapIntensity = 1.6; }
      return m;
    };
    const mats: Record<string, MeshStandardMaterial | ShaderMaterial> = {
      vidro: this.vidro,
      metal: metal(a.metal),
      tampa: metal(a.tampa),
      rotulo: new MeshStandardMaterial({ color: a.rotulo, roughness: 0.72, envMap: ambiente, envMapIntensity: claro ? 2.1 : 0.8 }),
      foil: new MeshStandardMaterial({ color: a.foil, metalness: 1, roughness: 0.26, envMap: ambiente, envMapIntensity: claro ? 0.9 : 2.1 }),
    };
    let corpo: Mesh | null = null;
    for (const [nome, geo] of geos) {
      const malha = new Mesh(geo, mats[nome] ?? mats.metal);
      if (nome === "vidro") corpo = malha;
      this.grupo.add(malha);
    }
    if (!corpo) throw new Error(`GLB sem vidro: ${id}`);
    this.corpo = corpo;
    corpo.onBeforeRender = () => {
      this.vidro.uniforms.uMundo.value.copy(corpo.matrixWorld);
      this.vidro.uniforms.uInv.value.copy(corpo.matrixWorld).invert();
      this.vidro.uniformsNeedUpdate = true;
    };
    this.descartaveis.push(...Object.values(mats));
    this.grupo.position.y = this.base;
  }

  /** O líquido obedece à inércia: o plano do nível oscila como uma mola quando o frasco gira. */
  passo(dt: number) {
    const t = Math.min(dt, 1 / 30);
    const g = this.grupo;
    const w = (g.rotation.y - this.antes.rot) / Math.max(dt, 1e-3);
    this.antes.rot = g.rotation.y;
    const alvoX = Math.max(-0.10, Math.min(0.10, w * 0.035)) + Math.tan(g.rotation.z) * 0.9;
    const alvoZ = -Math.tan(g.rotation.x) * 0.9;
    this.vel.x += ((alvoX - this.inclina.x) * 70 - this.vel.x * 4.2) * t;
    this.vel.z += ((alvoZ - this.inclina.z) * 70 - this.vel.z * 4.2) * t;
    this.inclina.x += this.vel.x * t;
    this.inclina.z += this.vel.z * t;
    const n = Math.hypot(this.inclina.x, 1, this.inclina.z);
    const nivel = molde(this.id).nivel;
    this.nivel.set(this.inclina.x / n, 1 / n, this.inclina.z / n, nivel / n);
  }

  descartar() {
    this.corpo.onBeforeRender = () => {};
    this.descartaveis.forEach((d) => d.dispose());
    this.grupo.removeFromParent();
  }
}
