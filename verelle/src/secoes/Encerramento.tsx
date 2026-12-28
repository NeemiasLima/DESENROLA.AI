import { useEffect, useRef } from "react";
import { Logotipo } from "../componentes/Marca";
import { Recorte } from "../componentes/Imagem";
import { institucional } from "../dados/institucional";
import { gsap, reduzido } from "../movimento";

const REDES = ["Instagram", "Pinterest", "YouTube"];

/** A marca, do tamanho da tela. */
export function Encerramento() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".fim-logo svg", { yPercent: 62 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".fim-logo", start: "top bottom", end: "bottom bottom", scrub: 0.6 } });
      gsap.fromTo(".fim-flor", { rotate: -34, y: 120 }, { rotate: 12, y: -40, ease: "none", scrollTrigger: { trigger: raiz.current, start: "top bottom", end: "bottom bottom", scrub: 1 } });
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={raiz} className="fim" data-lugar="fim" data-tom="escuro">
      <div className="fim-topo">
        <p className="fim-frase">“A essência de ser <i>inesquecível.</i>”</p>
        <Recorte nome="flor" className="fim-flor" largura={760} altura={700} />
        <div className="fim-links">
          <nav aria-label="Institucional">{institucional.map((p) => <a key={p.id} href={`#${p.id}`}>{p.titulo}</a>)}</nav>
          <nav aria-label="Redes sociais (demonstrativas)">{REDES.map((r) => <a key={r} href="#contato">{r}</a>)}</nav>
        </div>
      </div>
      <div className="fim-base">
        <div className="fim-logo"><Logotipo /></div>
        <div className="fim-pe"><p>MAISON DE PARFUMS</p><p>Projeto demonstrativo. Marca, preços, redes e pedidos são fictícios.</p></div>
      </div>
    </footer>
  );
}
