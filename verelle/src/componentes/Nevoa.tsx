import { useEffect, useRef } from "react";
import { gsap, reduzido } from "../movimento";
import { sopro } from "../som";
import { Logotipo } from "./Marca";

const TAU = Math.PI * 2;

/** Tufos de fumaça pré-desenhados: manchas somadas, para o contorno nunca ser um círculo. */
function tufos(cor: string) {
  return Array.from({ length: 5 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const mancha = (raio: number, r0: number, r1: number, a0: number, a1: number) => {
      const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * raio, r = r0 + Math.random() * (r1 - r0);
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${cor},${a0 + Math.random() * (a1 - a0)})`);
      gr.addColorStop(1, `rgba(${cor},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (let i = 0; i < 16; i++) mancha(56, 26, 60, 0.05, 0.12);
    for (let i = 0; i < 90; i++) mancha(88, 5, 22, 0.05, 0.17);
    // rasga o tufo para aparecerem vãos
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 34; i++) mancha(112, 8, 34, 0.12, 0.5);
    return c;
  });
}

interface Grao { x: number; y: number; vx: number; vy: number; r: number; vida: number; max: number }

/** O jato: núcleo aceso, riscos em leque, fumaça que sobe e gotas que voltam. */
function jato(tela: HTMLCanvasElement, bico: () => [number, number, number]) {
  const g = tela.getContext("2d")!;
  const claro = tufos("255,236,200"), quente = tufos("246,212,176");
  let W = 0, H = 0, raf = 0, antes = 0, t = -1;
  const riscos: Grao[] = [], fumo: (Grao & { i: number; g: number; vg: number })[] = [], gotas: Grao[] = [];
  const medir = () => {
    const d = Math.min(devicePixelRatio, 1.5);
    W = tela.clientWidth; H = tela.clientHeight;
    tela.width = W * d; tela.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  medir();
  addEventListener("resize", medir);
  const quadro = (agora: number) => {
    raf = requestAnimationFrame(quadro);
    const dt = Math.min(0.04, antes ? (agora - antes) / 1000 : 0.016);
    antes = agora;
    g.clearRect(0, 0, W, H);
    if (t < 0) return;
    t += dt;
    const [bx, by, e] = bico();
    const forca = t < 0.95 ? 1 : Math.max(0, 1 - (t - 0.95) / 0.35);
    if (forca > 0) {
      for (let i = 0; i < 15 * forca; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.75 * Math.random(), v = (900 + Math.random() * 1500) * e;
        riscos.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.6 + Math.random() * 1.1, vida: 0, max: 0.7 + Math.random() * 1.6 });
      }
      if (Math.random() < 62 * dt) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.42, v = (480 + Math.random() * 900) * e;
        fumo.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 24 * e, vida: 0, max: 1.7 + Math.random() * 1.3, i: (Math.random() * 5) | 0, g: Math.random() * TAU, vg: (Math.random() - 0.5) * 0.9 });
      }
    }
    if (t > 0.7 && gotas.length < 70) gotas.push({ x: bx + (Math.random() - 0.5) * 190 * e, y: by - (120 + Math.random() * 330) * e, vx: (Math.random() - 0.5) * 60, vy: -30 + Math.random() * 60, r: (1.2 + Math.random() ** 3 * 6) * e, vida: 0, max: 1.6 });

    // fumaça
    for (const p of fumo) {
      p.vida += dt;
      const k = p.vida / p.max;
      if (k >= 1) continue;
      p.vx *= Math.exp(-dt * 2.1); p.vy *= Math.exp(-dt * 2.3);
      p.vx += (Math.sin(p.g * 3 + t * 2) * 210 + Math.sin(p.y * 0.02) * 120) * dt;
      p.x += p.vx * dt; p.y += (p.vy - 26) * dt; p.g += p.vg * dt;
      const r = p.r + (205 * k ** 0.6 + 16) * e;
      g.save();
      g.globalAlpha = Math.min(1, k * 9) * (1 - k) ** 1.2 * 0.85;
      g.translate(p.x, p.y); g.rotate(p.g);
      g.drawImage(k < 0.18 ? claro[p.i] : quente[p.i], -r, -r, r * 2, r * 2);
      g.restore();
    }
    // núcleo
    g.globalCompositeOperation = "lighter";
    if (forca > 0) {
      const alt = Math.min(1, t * 5) * 330 * e;
      for (let i = 0; i < 9; i++) {
        const k = i / 8, r = (10 + 34 * k) * e * (0.85 + Math.random() * 0.3);
        const y = by - alt * k, gr = g.createRadialGradient(bx, y, 0, bx, y, r * 1.7);
        gr.addColorStop(0, `rgba(255,240,205,${0.75 * forca * (1 - k * 0.65)})`);
        gr.addColorStop(1, "rgba(255,190,110,0)");
        g.fillStyle = gr;
        g.fillRect(bx - r * 2, y - r * 2, r * 4, r * 4);
      }
    }
    // riscos
    g.lineCap = "round";
    for (const p of riscos) {
      p.vida += dt;
      if (p.vida > p.max) continue;
      p.vx *= Math.exp(-dt * 1.9); p.vy *= Math.exp(-dt * 1.9);
      p.vy += 70 * dt;
      const ax = p.x, ay = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const a = (1 - p.vida / p.max) * 0.85;
      g.strokeStyle = `rgba(255,240,214,${a})`;
      g.lineWidth = p.r;
      g.beginPath(); g.moveTo(ax - p.vx * 0.012, ay - p.vy * 0.012); g.lineTo(p.x, p.y); g.stroke();
    }
    g.globalCompositeOperation = "source-over";
    // gotas
    for (const p of gotas) {
      p.vida += dt;
      if (p.vida > p.max) continue;
      p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.vida * 6) * (1 - p.vida / p.max);
      const gr = g.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, 0, p.x, p.y, p.r);
      gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.45, `rgba(255,214,150,${a * 0.35})`); gr.addColorStop(1, `rgba(255,246,228,${a * 0.85})`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
    }
  };
  raf = requestAnimationFrame(quadro);
  return { soltar: () => { t = 0; }, parar: () => { cancelAnimationFrame(raf); removeEventListener("resize", medir); } };
}

interface Props { pronto: boolean; direto: boolean; aoAbrir: () => void; aoSair: () => void }

/**
 * Abertura: o frasco sobe, espera o 3D carregar, solta a névoa, e uma cortina creme varre a tela.
 * Clique, tecla ou rolagem adiantam. Quem chega por link de perfume não espera.
 */
export function Nevoa({ pronto, direto, aoAbrir, aoSair }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const cb = useRef({ aoAbrir, aoSair });
  cb.current = { aoAbrir, aoSair };
  const fonte = useRef<ReturnType<typeof jato> | null>(null);
  const subiu = useRef<gsap.core.Timeline | null>(null);
  const semCena = direto || reduzido();

  useEffect(() => {
    document.documentElement.classList.add("abrindo");
    if (!semCena) {
      const el = raiz.current!, img = el.querySelector("img")!;
      fonte.current = jato(el.querySelector("canvas")!, () => {
        const r = img.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height * 0.332, Math.min(1.25, innerHeight / 860)];
      });
      subiu.current = gsap.timeline()
        .from(img, { yPercent: 70, duration: 1.3, ease: "expo.out" }, 0.05)
        .fromTo(el.querySelector(".nevoa-logo"), { clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)", duration: 1.2, ease: "expo.inOut" }, 0.1);
    }
    return () => { document.documentElement.classList.remove("abrindo"); fonte.current?.parar(); subiu.current?.kill(); };
  }, []);

  useEffect(() => {
    if (!pronto) return;
    const fim = () => { document.documentElement.classList.remove("abrindo"); cb.current.aoSair(); };
    if (semCena) { cb.current.aoAbrir(); fim(); return; }
    const el = raiz.current!, q = gsap.utils.selector(el);
    const espera = Math.max(0, 0.95 - (subiu.current?.time() ?? 1));
    const tl = gsap.timeline({ onComplete: fim })
      .add(() => { fonte.current?.soltar(); sopro(); }, espera)
      .to(q("img"), { y: 10, duration: 0.09, yoyo: true, repeat: 1, ease: "power2.out" }, espera)
      .fromTo(q(".cortina-a"), { yPercent: 100 }, { yPercent: 0, duration: 0.85, ease: "expo.inOut" }, espera + 1.75)
      .fromTo(q(".cortina-b"), { yPercent: 100 }, { yPercent: 0, duration: 0.85, ease: "expo.inOut" }, espera + 1.87)
      .add(() => { el.classList.add("vazada"); fonte.current?.parar(); document.documentElement.classList.remove("abrindo"); cb.current.aoAbrir(); })
      .to(q(".cortina-b"), { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "+=0.02")
      .to(q(".cortina-a"), { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "<0.11");
    const pular = () => { tl.timeScale(3.2); };
    const evs = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    evs.forEach((e) => addEventListener(e, pular, { passive: true }));
    return () => { tl.kill(); evs.forEach((e) => removeEventListener(e, pular)); };
  }, [pronto]);

  return (
    <div ref={raiz} className={`nevoa${semCena ? " simples" : ""}`} role="status" aria-label="Carregando VÉRÉLLE">
      <div className="nevoa-campo">
        <canvas aria-hidden="true" />
        <Logotipo className="nevoa-logo" />
        {!semCena && <img src={`${import.meta.env.BASE_URL}campanha/r-aberto.webp`} alt="" width={900} height={900} fetchPriority="high" />}
      </div>
      <i className="cortina-a" /><i className="cortina-b" />
    </div>
  );
}
