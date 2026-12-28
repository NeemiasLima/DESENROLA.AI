import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, Color, HalfFloatType, Mesh, MeshBasicMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Scene, ShaderMaterial, SRGBColorSpace,
  WebGLRenderer, type Texture,
} from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { FUNDO_FRAG, FUNDO_VERT, PISO_FRAG, PISO_VERT } from "./glsl";
import { CLIMAS, criarLuz, type Clima } from "./luzes";

export interface Qualidade { dpr: number; rebotes: number; amostras: number; espelho: boolean; poeira: number }

export function detectar(): Qualidade {
  const toque = matchMedia("(pointer: coarse)").matches;
  const estreita = Math.min(innerWidth, innerHeight) < 700;
  if (toque || estreita) return { dpr: Math.min(devicePixelRatio, 1.75), rebotes: 7, amostras: devicePixelRatio > 1.5 ? 1 : 2, espelho: false, poeira: 70 };
  return { dpr: Math.min(devicePixelRatio, 2), rebotes: 10, amostras: devicePixelRatio > 1.5 ? 2 : 4, espelho: true, poeira: 170 };
}

export const temWebGL = (() => {
  let r: boolean | null = null;
  return () => {
    if (r === null) {
      try { r = !!document.createElement("canvas").getContext("webgl2"); } catch { r = false; }
    }
    return r;
  };
})();

/** Renderer, luz, fundo, piso e poeira. Hero e palco de produto montam a mesma cena. */
export class Estudio {
  readonly cena = new Scene();
  readonly camera = new PerspectiveCamera(24, 1, 0.05, 60);
  readonly luz;
  readonly q: Qualidade;
  readonly renderer: WebGLRenderer;
  private pmrem: PMREMGenerator;
  private ambientes = new Map<Clima, Texture>();
  private piso: Mesh;
  private poeira: Points;
  private fundo: Mesh;
  private dpr: number;
  private lentos = 0;
  private quadros = 0;

  constructor(readonly canvas: HTMLCanvasElement, clima: Clima, q = detectar()) {
    this.q = q;
    this.dpr = q.dpr;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(this.dpr);
    this.pmrem = new PMREMGenerator(this.renderer);
    this.luz = criarLuz(clima);

    this.fundo = new Mesh(new PlaneGeometry(60, 40), new ShaderMaterial({
      vertexShader: FUNDO_VERT, fragmentShader: FUNDO_FRAG, depthWrite: false,
      uniforms: { ...this.luz, uNevoa: { value: 0.17 } },
    }));
    this.fundo.position.z = this.luz.uHalo.value.z;
    this.fundo.renderOrder = -2;
    this.cena.add(this.fundo);

    const geo = new PlaneGeometry(40, 16);
    if (q.espelho) {
      const r = new Reflector(geo, {
        textureWidth: 1024, textureHeight: 1024, clipBias: 0.002, multisample: 0,
        shader: { name: "Piso", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } }, vertexShader: PISO_VERT, fragmentShader: PISO_FRAG },
      });
      const m = r.material as ShaderMaterial;
      Object.assign(m.uniforms, this.luz, { uTem: { value: 1 } });
      m.uniforms.color.value = new Color(1, 1, 1);
      r.getRenderTarget().texture.type = HalfFloatType;
      this.piso = r;
    } else {
      this.piso = new Mesh(geo, new ShaderMaterial({
        vertexShader: PISO_VERT, fragmentShader: PISO_FRAG,
        uniforms: { ...this.luz, uTem: { value: 0 }, tDiffuse: { value: null }, color: { value: new Color(1, 1, 1) }, textureMatrix: { value: this.fundo.matrixWorld } },
      }));
    }
    this.piso.rotation.x = -Math.PI / 2;
    this.piso.position.set(0, 0, 4);
    this.cena.add(this.piso);
    this.poeira = this.criarPoeira(q.poeira);
    this.cena.add(this.poeira);
  }

  private criarPoeira(n: number) {
    const g = new BufferGeometry();
    const pos = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 1] = Math.random() * 3.4;
      pos[i * 3 + 2] = -3 + Math.random() * 5.4;
      s[i] = Math.random();
    }
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aS", new BufferAttribute(s, 1));
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uTempo: this.luz.uTempo, uLuzB: this.luz.uLuzB, uEsc: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aS; uniform float uTempo, uEsc; varying float vA;
        void main(){
          vec3 p=position; float t=uTempo*(.02+.03*aS);
          p.y=mod(p.y+t,3.4); p.x+=sin(uTempo*.13+aS*40.)*.10; p.z+=cos(uTempo*.11+aS*70.)*.08;
          vec4 mv=modelViewMatrix*vec4(p,1.);
          float foco=abs(-mv.z-6.6);                   // fora de foco cresce e apaga
          gl_PointSize=uEsc*(1.6+aS*1.8+foco*2.6)*(6./-mv.z);
          vA=smoothstep(2.6,4.6,-mv.z)*(.25+.75*aS)*(.55+.45*sin(uTempo*.7+aS*90.))/(1.+foco*1.5)*smoothstep(0.,.3,p.y)*smoothstep(3.4,2.6,p.y);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLuzB; varying float vA;
        void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(uLuzB*vA*smoothstep(.5,.18,r),1.); 
          #include <colorspace_fragment>
        }`,
    });
    const p = new Points(g, m);
    p.frustumCulled = false;
    return p;
  }

  /** Ambiente das peças metálicas: os mesmos softboxes, filtrados por PMREM. */
  ambiente(clima: Clima): Texture {
    const pronto = this.ambientes.get(clima);
    if (pronto) return pronto;
    const c = CLIMAS[clima], s = new Scene();
    const caixa = new BoxGeometry(1, 1, 1);
    const cartao = (cor: number[], f: number, p: [number, number, number], e: [number, number, number]) => {
      const m = new MeshBasicMaterial({ color: new Color().setRGB(cor[0] * f, cor[1] * f, cor[2] * f) });
      const b = new Mesh(caixa, m);
      b.position.set(...p); b.scale.set(...e); b.lookAt(0, 0, 0);
      s.add(b);
    };
    s.background = new Color().setRGB(0.012 + c.borda[0] * 0.05, 0.010 + c.borda[1] * 0.05, 0.010 + c.borda[2] * 0.05);
    cartao(c.halo, 2.2, [0, 0.4, -7], [6, 5, 0.1]);
    cartao(c.a, 9, [-6, 1.6, -2], [1.4, 7, 0.1]);
    cartao(c.b, 9, [6, 1.4, -1], [0.9, 7, 0.1]);
    cartao([1, 0.93, 0.84], 7, [3.4, 1.8, 5.2], [0.8, 5, 0.1]);
    cartao([1, 0.9, 0.78], 2.2, [-3.2, 1.2, 6], [2.2, 3.2, 0.1]);
    cartao([1, 0.95, 0.9], 4, [0, 7, 1], [4, 2, 0.1]);
    const t = this.pmrem.fromScene(s, 0.02).texture;
    s.traverse((o) => { if (o instanceof Mesh) (o.material as MeshBasicMaterial).dispose(); });
    caixa.dispose();
    this.ambientes.set(clima, t);
    return t;
  }

  tamanho(w: number, h: number) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    (this.poeira.material as ShaderMaterial).uniforms.uEsc.value = this.renderer.getPixelRatio() * Math.max(0.7, h / 900);
  }

  desenhar(dt: number) {
    this.luz.uTempo.value += Math.min(dt, 0.1);
    this.renderer.render(this.cena, this.camera);
    this.adaptar(dt);
  }

  /** Se a GPU não acompanha, reduz a resolução aos poucos em vez de engasgar. */
  private adaptar(dt: number) {
    if (dt > 0.25) return;
    this.quadros++;
    if (dt > 1 / 42) this.lentos++;
    if (this.quadros < 50) return;
    if (this.lentos > 25 && this.dpr > 0.8) {
      this.dpr = Math.max(0.8, this.dpr * 0.8);
      this.renderer.setPixelRatio(this.dpr);
      const { clientWidth: w, clientHeight: h } = this.canvas;
      this.tamanho(w, h);
    }
    this.quadros = this.lentos = 0;
  }

  descartar() {
    this.ambientes.forEach((t) => t.dispose());
    this.pmrem.dispose();
    this.cena.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        if (o instanceof Reflector) o.dispose();
        else if (o === this.fundo || o === this.piso || o === this.poeira) { o.geometry.dispose(); (o.material as ShaderMaterial).dispose(); }
      }
    });
    this.renderer.dispose();
  }
}
