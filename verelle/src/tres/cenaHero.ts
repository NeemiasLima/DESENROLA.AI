import { Vector3 } from "three";
import type { PerfumeId } from "../dados/catalogo";
import { Estudio } from "./estudio";
import { carregar, Frasco } from "./frasco";

/** Tudo o que o scroll anima. A câmera é descrita em torno do frasco, nunca em saltos. */
export interface Plano { cx: number; cy: number; cz: number; ax: number; ay: number; az: number; giro: number; luz: number; halo: number; hx: number }

export const PLANOS = {
  abertura: { cx: 0, cy: 1.16, cz: 7.6, ax: 0, ay: 0.96, az: 0, giro: -0.29, luz: 0, halo: 0.86, hx: 0 },
  tampa: { cx: 0.80, cy: 2.05, cz: 3.0, ax: 0.52, ay: 1.60, az: 0, giro: -0.16, luz: -0.55, halo: 0.62, hx: -1.25 },
  rotulo: { cx: -0.80, cy: 1.05, cz: 2.95, ax: -0.52, ay: 0.90, az: 0, giro: 0.06, luz: 0.10, halo: 0.70, hx: 1.15 },
  base: { cx: 0.66, cy: 0.40, cz: 3.0, ax: 0.52, ay: 0.42, az: 0, giro: 0.38, luz: 0.65, halo: 0.95, hx: -0.75 },
  mergulho: { cx: 0.02, cy: 0.40, cz: 0.62, ax: 0, ay: 0.42, az: -0.2, giro: 0.06, luz: 0.9, halo: 1.5, hx: 0 },
} satisfies Record<string, Plano>;

/** Em pé, o frasco precisa caber na largura e deixar espaço para o texto. */
export function planosPara(aspecto: number): typeof PLANOS {
  if (aspecto >= 1.55) return PLANOS;
  // telas 4:3: recua para o título não encostar no frasco
  if (aspecto >= 1) return { ...PLANOS, abertura: { ...PLANOS.abertura, cz: (PLANOS.abertura.cz * 1.6) / aspecto } };
  const k = Math.min(1.5, 0.78 / aspecto);
  return {
    abertura: { ...PLANOS.abertura, cz: 10.6 * Math.max(1, 0.5 / aspecto), cy: 1.45, ay: 1.20 },
    tampa: { ...PLANOS.tampa, cx: 0.8, cz: 2.75 * k, ax: 0, ay: 1.52, hx: 0 },
    rotulo: { ...PLANOS.rotulo, cx: -0.28, giro: -0.24, cz: 2.8 * k, ax: 0, ay: 0.72, hx: 0 },
    base: { ...PLANOS.base, cx: 0.4, cz: 2.75 * k, ax: 0, ay: 0.16, hx: 0 },
    mergulho: PLANOS.mergulho,
  };
}

export class CenaHero {
  readonly plano: Plano;
  private est: Estudio;
  private frasco: Frasco | null = null;
  private ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  private raf = 0;
  private antes = 0;
  private alvo = new Vector3();
  private rodando = false;
  private forca: number;

  constructor(canvas: HTMLCanvasElement, private id: PerfumeId, plano: Plano) {
    this.plano = { ...plano };
    this.est = new Estudio(canvas, "ambar");
    this.forca = this.est.luz.uHaloForca.value;
  }

  async preparar() {
    const geos = await carregar(this.id);
    this.frasco = new Frasco(this.id, geos, this.est.luz, this.est.ambiente("ambar"), this.est.q.rebotes, this.est.q.amostras);
    this.est.cena.add(this.frasco.grupo);
    this.posicionar(0, 0);
    await this.est.renderer.compileAsync(this.est.cena, this.est.camera);
    this.est.desenhar(0);
  }

  tamanho(w: number, h: number) { this.est.tamanho(w, h); if (!this.rodando) this.est.desenhar(0); }
  apontar(x: number, y: number) { this.ponteiro.x = x; this.ponteiro.y = y; }

  private posicionar(t: number, dt: number) {
    const p = this.plano, k = 1 - Math.exp(-dt * 3.2), m = this.ponteiro;
    m.sx += (m.x - m.sx) * k;
    m.sy += (m.y - m.sy) * k;
    const { camera, luz } = this.est;
    const perto = Math.min(1, p.cz / 7);
    camera.position.set(p.cx + m.sx * 0.28 * perto, Math.max(0.08, p.cy - m.sy * 0.14 * perto), p.cz);
    camera.lookAt(this.alvo.set(p.ax, p.ay, p.az));
    if (this.frasco) {
      this.frasco.grupo.rotation.y = p.giro + Math.sin(t * 0.32) * 0.07 + m.sx * 0.10;
      this.frasco.passo(dt);
    }
    luz.uVarredura.value = p.luz + Math.sin(t * 0.21) * 0.05 - m.sx * 0.10;
    luz.uHaloForca.value = this.forca * p.halo;
    luz.uHalo.value.x = p.hx;
  }

  private quadro = (agora: number) => {
    if (!this.rodando) return;
    const dt = this.antes ? (agora - this.antes) / 1000 : 0.016;
    this.antes = agora;
    this.raf = requestAnimationFrame(this.quadro);
    // há uma camada por cima: deixa a placa de vídeo para ela
    if (document.documentElement.classList.contains("travada")) return;
    this.posicionar(agora / 1000, Math.min(dt, 0.1));
    this.est.desenhar(dt);
  };

  /** Só desenha enquanto o hero está visível. */
  ligar(sim: boolean) {
    if (sim === this.rodando) return;
    this.rodando = sim;
    this.antes = 0;
    if (sim) this.raf = requestAnimationFrame(this.quadro);
    else cancelAnimationFrame(this.raf);
  }

  descartar() { this.ligar(false); this.frasco?.descartar(); this.est.descartar(); }
}
