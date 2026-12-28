import { useEffect, useRef } from "react";
import { Logotipo, SimboloV } from "../componentes/Marca";
import { institucional } from "../dados/institucional";
import { gsap, reduzido } from "../movimento";

const REDES = ["Instagram", "Pinterest", "YouTube"];

export function Encerramento() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: raiz.current, start: "top 45%" } })
        .fromTo(".fim-v", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.6, ease: "expo.inOut" })
        .from(".fim-logo, .fim-sub, .fim-frase", { autoAlpha: 0, y: 24, stagger: 0.14, duration: 1.3 }, 0.8);
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={raiz} className="fim">
      <div className="fim-marca">
        <SimboloV className="fim-v" />
        <Logotipo className="fim-logo" />
        <p className="fim-sub">MAISON DE PARFUMS</p>
        <p className="fim-frase">“A essência de ser inesquecível.”</p>
      </div>
      <div className="fim-links">
        <nav aria-label="Institucional">{institucional.map((p) => <a key={p.id} href={`#${p.id}`}>{p.titulo}</a>)}</nav>
        <ul aria-label="Redes sociais (demonstrativas)">{REDES.map((r) => <li key={r}><a href="#contato">{r}</a></li>)}</ul>
        <p>Projeto demonstrativo. Marca, preços, redes e pedidos são fictícios.</p>
      </div>
    </footer>
  );
}
