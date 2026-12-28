import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
gsap.defaults({ ease: "power3.out", duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

export const reduzido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export { gsap, ScrollTrigger, SplitText, Flip };

let lenis: Lenis | null = null;
let travas = 0;

export function iniciarRolagem() {
  if (reduzido()) return () => {};
  const l = (lenis = new Lenis({ lerp: 0.11, anchors: false }));
  l.on("scroll", ScrollTrigger.update);
  const passo = (t: number) => l.raf(t * 1000);
  gsap.ticker.add(passo);
  gsap.ticker.lagSmoothing(0);
  if (travas) l.stop();
  return () => { gsap.ticker.remove(passo); l.destroy(); lenis = null; };
}

/** Camadas e sacola travam a página de trás; contadas para suportar uma sobre a outra. */
export function travar() {
  if (++travas === 1) { lenis?.stop(); document.documentElement.classList.add("travada"); }
  return () => { if (--travas === 0) { lenis?.start(); document.documentElement.classList.remove("travada"); } };
}

export function irPara(alvo: string | number, imediato = false) {
  const el = typeof alvo === "string" ? document.getElementById(alvo) : null;
  if (typeof alvo === "string" && !el) return;
  if (lenis) {
    const y = el ? el.getBoundingClientRect().top + scrollY : (alvo as number);
    lenis.scrollTo(y, { immediate: imediato, duration: Math.min(3.2, 1.1 + Math.abs(y - scrollY) / 3200) });
  }
  else if (el) el.scrollIntoView();
  else scrollTo(0, alvo as number);
  if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
}

/** Transição da marca: o próximo capítulo entra por um V que se abre. */
export function recorteV(p: number) {
  const x = p * 135, y = p * 235;
  return `polygon(${50 - x}% 0%, ${50 + x}% 0%, 50% ${y}%)`;
}

/** Título revelado linha a linha, de baixo para cima, por trás de uma máscara. */
export function revelar(el: Element, opcoes: gsap.TweenVars = {}) {
  return SplitText.create(el, {
    type: "lines", mask: "lines", autoSplit: true, linesClass: "linha",
    onSplit: (s) => gsap.from(s.lines, { yPercent: 112, duration: 1.25, stagger: 0.11, ease: "expo.out", ...opcoes }),
  });
}
