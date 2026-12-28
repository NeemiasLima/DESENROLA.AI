import { Color } from "three";
import type { PerfumeId } from "../dados/catalogo";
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
  private w = 1;
  private h = 1;

  constructor(private canvas: HTMLCanvasElement, primeiro: PerfumeId) {
    this.est = new Estudio(canvas, acabamento(primeiro).luz as Clima);
    this.est.luz.uHalo.value.w = 5.4;
    this.est.camera.fov = 24;
    this.ligarArraste();
    this.raf = requestAnimationFrame(this.quadro);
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
    para(l.uHaloCor.value, c.halo); para(l.uHaloBorda.value, c.borda); para(l.uLuzA.value, c.a); para(l.uLuzB.value, c.b);
    this.enquadrar();
  }

  tamanho(w: number, h: number) { this.w = w; this.h = h; this.est.tamanho(w, h); this.enquadrar(); }

  private enquadrar() {
    const alt = this.atual?.altura ?? 2, a = this.w / this.h;
    const { camera } = this.est;
    // a altura do frasco ocupa ~62% do quadro; em telas estreitas a largura manda
    const dist = Math.max(alt / 0.60, 1.75 / Math.max(a, 0.3)) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(0, alt * 0.60, dist);
    camera.lookAt(0, alt * 0.47, 0);
    this.est.luz.uHalo.value.y = alt * 0.5;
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
      f.grupo.position.y = f.base + (1 - this.entrada.s) * 0.25;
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
    this.est.descartar();
  }
}
