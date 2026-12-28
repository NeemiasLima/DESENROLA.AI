import { Vector3 } from "three";
import type { PerfumeId } from "../dados/catalogo";
import { Estudio } from "./estudio";
import { carregar, carregarMalha, Frasco } from "./frasco";
import { Petalas } from "./petalas";

/** Tudo o que o scroll anima. `tomba` inclina o frasco; `foco` desfoca o jardim quando a câmera chega perto. */
export interface Plano { cx: number; cy: number; cz: number; ax: number; ay: number; giro: number; tomba: number; luz: number; cena: number; foco: number }

export const PLANOS = {
  abertura: { cx: 0, cy: 1.05, cz: 7.0, ax: -0.92, ay: 0.98, giro: -0.30, tomba: -0.17, luz: 0, cena: 1, foco: 0.6 },
  tampa: { cx: 0.80, cy: 1.95, cz: 3.1, ax: 0.56, ay: 1.66, giro: -0.16, tomba: -0.05, luz: -0.55, cena: 0.52, foco: 3.4 },
  rotulo: { cx: -0.80, cy: 1.02, cz: 2.95, ax: -0.56, ay: 0.90, giro: 0.06, tomba: 0.03, luz: 0.10, cena: 0.56, foco: 3.4 },
  base: { cx: 0.66, cy: 0.46, cz: 3.0, ax: 0.56, ay: 0.42, giro: 0.38, tomba: 0, luz: 0.65, cena: 0.66, foco: 3.8 },
  mergulho: { cx: 0.02, cy: 0.42, cz: 0.62, ax: 0, ay: 0.42, giro: 0.06, tomba: 0, luz: 0.9, cena: 1.4, foco: 4.5 },
} satisfies Record<string, Plano>;

/** Em pé, o frasco centraliza e abre espaço para o texto em cima e embaixo. */
export function planosPara(aspecto: number): typeof PLANOS {
  if (aspecto >= 1.55) return PLANOS;
  if (aspecto >= 1) return { ...PLANOS, abertura: { ...PLANOS.abertura, cz: (PLANOS.abertura.cz * 1.6) / aspecto, ax: -0.80 } };
  const k = Math.min(1.5, 0.78 / aspecto);
  return {
    abertura: { ...PLANOS.abertura, cz: 10.2 * Math.max(1, 0.5 / aspecto), cy: 1.35, ax: -0.05, ay: 1.18 },
    tampa: { ...PLANOS.tampa, cx: 0.8, cz: 2.75 * k, ax: 0, ay: 1.52 },
    rotulo: { ...PLANOS.rotulo, cx: -0.28, giro: -0.24, cz: 2.8 * k, ax: 0, ay: 0.72 },
    base: { ...PLANOS.base, cx: 0.4, cz: 2.75 * k, ax: 0, ay: 0.16 },
    mergulho: PLANOS.mergulho,
  };
}

export class CenaHero {
  readonly plano: Plano;
  private est: Estudio;
  private frasco: Frasco | null = null;
  private petalas: Petalas | null = null;
  private ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  private raf = 0;
  private antes = 0;
  private alvo = new Vector3();
  private rodando = false;
  private retrato: boolean | null = null;

  constructor(private canvas: HTMLCanvasElement, private id: PerfumeId, plano: Plano) {
    this.plano = { ...plano };
    this.est = new Estudio(canvas, "ambar");
  }

  /** O jardim tem um enquadramento para tela deitada e outro para tela em pé. */
  private async jardim(aspecto: number) {
    const retrato = aspecto < 1;
    if (retrato === this.retrato) return;
    this.retrato = retrato;
    const base = `${import.meta.env.BASE_URL}campanha/jardim`;
    // altura do plano: cobre a tela mesmo nas mais largas
    await this.est.cenario(`${base}${retrato ? "-v" : ""}.webp`, retrato ? 7.6 : 6.4 * Math.max(1, aspecto / 1.7), retrato ? 1.1 : 0.98);
  }

  async preparar() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    // sem as pétalas o hero continua de pé
    const [geos, petala] = await Promise.all([carregar(this.id), carregarMalha("petala").catch(() => null), this.jardim(w / h)]);
    this.frasco = new Frasco(this.id, geos, this.est.luz, this.est.ambiente("ambar"), this.est.q.rebotes, this.est.q.amostras);
    this.est.cena.add(this.frasco.grupo);
    if (petala) {
      this.petalas = new Petalas(petala, this.est.ambiente("rosa"), this.est.q.poeira > 100 ? 30 : 14, w / h < 1);
      this.est.cena.add(this.petalas.malha);
    }
    this.posicionar(0, 0);
    await this.est.renderer.compileAsync(this.est.cena, this.est.camera);
    this.est.desenhar(0);
  }

  tamanho(w: number, h: number) {
    this.est.tamanho(w, h);
    if (this.retrato !== null) this.jardim(w / h).catch(() => {});
    if (!this.rodando) this.est.desenhar(0);
  }
  apontar(x: number, y: number) { this.ponteiro.x = x; this.ponteiro.y = y; }

  private posicionar(t: number, dt: number) {
    const p = this.plano, k = 1 - Math.exp(-dt * 3.2), m = this.ponteiro;
    m.sx += (m.x - m.sx) * k;
    m.sy += (m.y - m.sy) * k;
    const { camera, luz } = this.est;
    const longe = Math.min(1, p.cz / 7);
    camera.position.set(p.cx + m.sx * 0.30 * longe, p.cy - m.sy * 0.16 * longe, p.cz);
    camera.lookAt(this.alvo.set(p.ax, p.ay, 0));
    if (this.frasco) {
      const g = this.frasco.grupo, solto = Math.abs(p.tomba) / 0.17;
      g.rotation.y = p.giro + Math.sin(t * 0.32) * 0.07 + m.sx * 0.12;
      g.rotation.z = p.tomba + Math.sin(t * 0.55) * 0.022 * solto;
      g.position.y = this.frasco.base + Math.sin(t * 0.7) * 0.030 * solto;
      this.frasco.passo(dt);
    }
    if (this.petalas) {
      // no close elas atrapalhariam o texto: ficam só no plano aberto
      this.petalas.malha.visible = p.cz > 4.2;
      this.petalas.passo(t, dt, 1 - longe);
    }
    luz.uVarredura.value = p.luz + Math.sin(t * 0.21) * 0.05 - m.sx * 0.10;
    luz.uHaloForca.value = p.cena;
    luz.uCenaTam.value.z = p.foco;
    luz.uHalo.value.x = this.retrato ? -0.05 : -1.15;
    // acompanha a paralaxe para ficar sempre atrás do líquido
    const z = luz.uHalo.value.z, f = (p.cz - z) / p.cz;
    luz.uContra.value.set(camera.position.x * (1 - f), camera.position.y + (0.78 - camera.position.y) * f, 0.95);
  }

  private quadro = (agora: number) => {
    if (!this.rodando) return;
    const dt = this.antes ? (agora - this.antes) / 1000 : 0.016;
    this.antes = agora;
    this.raf = requestAnimationFrame(this.quadro);
    // há uma camada ou a abertura por cima: deixa a placa de vídeo para ela
    const c = document.documentElement.classList;
    if (c.contains("travada") || c.contains("abrindo")) return;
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

  descartar() { this.ligar(false); this.frasco?.descartar(); this.petalas?.descartar(); this.est.descartar(); }
}
