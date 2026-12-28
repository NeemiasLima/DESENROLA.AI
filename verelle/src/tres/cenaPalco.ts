import { CanvasTexture, Color, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace } from "three";
import { perfume, type PerfumeId } from "../dados/catalogo";
import { gsap } from "../movimento";
import { Estudio } from "./estudio";
import { carregar, Frasco } from "./frasco";
import { acabamento, CLIMAS, type Clima } from "./luzes";

/** Palco de produto: um frasco por vez, girável, com o ambiente da coleção. */
export class CenaPalco {
  private est: Estudio;
  private atual: Frasco | null = null;
  private pedido = 0;
  private raf = 0;
  private antes = 0;
  private rot = { livre: 0, vel: 0, alvo: -0.32, y: 0 };
  private entrada = { s: 1 };
  private ultimoGesto = 0;
  private vivo = true;
  private letras: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private sombra: Mesh<PlaneGeometry, ShaderMaterial>;
  private w = 1;
  private h = 1;

  constructor(private canvas: HTMLCanvasElement, primeiro: PerfumeId) {
    this.est = new Estudio(canvas, acabamento(primeiro).luz as Clima);
    this.est.luz.uHalo.value.w = 6.4;
    this.est.luz.uHaloForca.value = 1;
    this.est.luz.uCheio.value = 1;
    this.letras = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
    this.letras.position.z = -1.6;
    this.letras.renderOrder = -1;
    this.est.cena.add(this.letras);
    // sombra solta embaixo do frasco
    this.sombra = new Mesh(new PlaneGeometry(1.9, 0.20), new ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uF: { value: 0 } },
      vertexShader: "varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying vec2 v; uniform float uF; void main(){ gl_FragColor=vec4(0.,0.,0.,uF*pow(max(0.,1.-length(v)),1.6)); }",
    }));
    this.sombra.position.set(0, -0.30, 0);
    this.sombra.renderOrder = -1;
    this.est.cena.add(this.sombra);
    this.ligarArraste();
    this.raf = requestAnimationFrame(this.quadro);
  }

  /** Nome do perfume em contorno, atrás do frasco. */
  private escrever(id: PerfumeId) {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, nome = perfume(id)!.nome;
    c.width = 2048; c.height = 460;
    let tam = 380;
    const fonte = () => `italic 500 ${tam}px "Playfair Display Variable", Georgia, serif`;
    g.font = fonte();
    tam *= Math.min(1, 1960 / g.measureText(nome).width);
    g.font = fonte();
    g.strokeStyle = "#fff"; g.lineWidth = 2; g.textAlign = "center"; g.textBaseline = "middle";
    g.strokeText(nome, 1024, 240);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    this.letras.material.map?.dispose();
    this.letras.material.map = t;
    this.letras.material.needsUpdate = true;
    gsap.fromTo(this.letras.material, { opacity: 0 }, { opacity: 0.24, duration: 1.6, delay: 0.3, overwrite: true });
    gsap.fromTo(this.letras.position, { x: 1.7 }, { x: 0.95, duration: 2.6, ease: "expo.out", overwrite: true });
  }

  async mostrar(id: PerfumeId) {
    const n = ++this.pedido;
    const clima = acabamento(id).luz as Clima;
    const geos = await carregar(id);
    if (!this.vivo || n !== this.pedido) return;
    const novo = new Frasco(id, geos, this.est.luz, this.est.ambiente(clima), this.est.q.rebotes, this.est.q.amostras);
    const velho = this.atual;
    this.atual = novo;
    velho?.descartar();
    this.est.cena.add(novo.grupo);
    this.rot.livre = 0; this.rot.vel = 0;
    // entra girando e assenta: o líquido balança junto
    gsap.fromTo(this.rot, { y: velho ? 1.9 : -1.3 }, { y: 0, duration: 1.9, ease: "expo.out", overwrite: true });
    gsap.fromTo(this.entrada, { s: 0 }, { s: 1, duration: 1.3, ease: "expo.out", overwrite: true });
    const c = CLIMAS[clima], l = this.est.luz, d = velho ? 0.9 : 0;
    const para = (alvo: Color, v: number[]) => gsap.to(alvo, { r: v[0], g: v[1], b: v[2], duration: d, overwrite: true });
    const pal = perfume(id)!.palco.map((h) => new Color(h).toArray());
    para(l.uHaloCor.value, pal[0]); para(l.uHaloBorda.value, pal[1]); para(l.uLuzA.value, c.a); para(l.uLuzB.value, c.b);
    this.escrever(id);
    this.enquadrar();
  }

  tamanho(w: number, h: number) { this.w = w; this.h = h; this.est.tamanho(w, h); this.enquadrar(); }

  private enquadrar() {
    const alt = this.atual?.altura ?? 2, a = this.w / this.h, largo = a > 1;
    const { camera } = this.est;
    // deitado: frasco à esquerda, texto à direita. Em pé: frasco centralizado
    const ocupa = largo ? 0.62 : 0.66;
    const dist = Math.max(alt / ocupa, (largo ? 3.9 : 1.8) / a) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(0, alt * 0.58, dist);
    camera.lookAt(0, alt * (largo ? 0.40 : 0.44), 0);
    if (largo) camera.setViewOffset(this.w, this.h, this.w * 0.215, 0, this.w, this.h);
    else camera.clearViewOffset();
    this.est.luz.uHalo.value.y = alt * 0.52;
    const f = (dist + 4) / dist;
    this.est.luz.uContra.value.set(0, alt * 0.58 + (alt * 0.36 - alt * 0.58) * f, 0.5);
    const larg = largo ? 6.4 : 3.4;
    this.letras.scale.set(larg, (larg * 460) / 2048, 1);
    this.letras.position.y = alt * 0.47;
  }

  private ligarArraste() {
    const c = this.canvas;
    let x = 0, preso = false;
    c.addEventListener("pointerdown", (e) => { preso = true; x = e.clientX; c.setPointerCapture(e.pointerId); c.classList.add("girando"); });
    c.addEventListener("pointermove", (e) => {
      if (!preso) return;
      const d = (e.clientX - x) * 0.0085;
      x = e.clientX;
      this.rot.livre += d;
      this.rot.vel = d * 60;
      this.ultimoGesto = performance.now();
    });
    const soltar = () => { preso = false; c.classList.remove("girando"); };
    c.addEventListener("pointerup", soltar);
    c.addEventListener("pointercancel", soltar);
    c.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (!d) return;
      e.preventDefault();
      this.rot.vel = d * 2.6;
      this.ultimoGesto = performance.now();
    });
  }

  private quadro = (agora: number) => {
    if (!this.vivo) return;
    const dt = this.antes ? Math.min((agora - this.antes) / 1000, 0.1) : 0.016;
    this.antes = agora;
    const r = this.rot, t = agora / 1000, f = this.atual;
    if (!this.canvas.classList.contains("girando")) r.livre += r.vel * dt;
    r.vel *= Math.exp(-dt * 3.4);
    if (f) {
      const parado = Math.min(1, Math.max(0, (agora - this.ultimoGesto) / 1000 - 0.6));
      f.grupo.rotation.y = r.alvo + r.livre + r.y + Math.sin(t * 0.45) * 0.10 * parado;
      const boia = Math.sin(t * 0.9) * 0.022;
      f.grupo.position.y = f.base + (1 - this.entrada.s) * 0.35 + boia;
      f.grupo.rotation.z = (1 - this.entrada.s) * -0.22 + Math.sin(t * 0.6) * 0.012;
      this.sombra.material.uniforms.uF.value = 0.55 * this.entrada.s * (1 - boia * 6);
      f.passo(dt);
    }
    this.est.luz.uVarredura.value = Math.sin(t * 0.25) * 0.10 + (1 - this.entrada.s) * -1.1;
    this.est.desenhar(dt);
    this.raf = requestAnimationFrame(this.quadro);
  };

  descartar() {
    this.vivo = false;
    cancelAnimationFrame(this.raf);
    gsap.killTweensOf([this.rot, this.entrada]);
    this.atual?.descartar();
    gsap.killTweensOf([this.letras.position, this.letras.material]);
    this.letras.material.map?.dispose(); this.letras.material.dispose(); this.letras.geometry.dispose();
    this.sombra.material.dispose(); this.sombra.geometry.dispose();
    this.est.descartar();
  }
}
