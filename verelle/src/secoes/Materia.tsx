import { useEffect, useRef } from "react";
import { Imagem } from "../componentes/Imagem";
import { gsap, reduzido, revelar, ScrollTrigger } from "../movimento";

export function Materia() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      revelar(raiz.current!.querySelector("h2")!, { scrollTrigger: { trigger: ".materia h2", start: "top 82%" } });
      gsap.utils.toArray<HTMLElement>(".materia figure").forEach((f) => {
        gsap.fromTo(f.querySelector("img"), { scale: 1.18, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, raiz);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);
  const q = { largura: 1080, altura: 1080, sizes: "(max-width: 800px) 100vw, 50vw" };
  return (
    <section ref={raiz} className="materia" data-lugar="materia" data-tom="escuro" aria-labelledby="t-materia">
      <h2 id="t-materia">Vidro, metal, papel <i>e um V no fundo.</i></h2>
      <figure className="m-vidro">
        <div><Imagem nome="macro-vidro" alt="Base do frasco em macro: o líquido âmbar termina em V dentro do vidro" {...q} /></div>
        <figcaption><b>Vidro</b> Paredes grossas e base maciça. O corte em V segura a luz no fundo do frasco.</figcaption>
      </figure>
      <figure className="m-metal">
        <div><Imagem nome="macro-metal" alt="Tampa de ouro escovado em macro" {...q} /></div>
        <figcaption><b>Metal</b> Tampa em bloco, riscada em uma só direção.</figcaption>
      </figure>
      <figure className="m-papel">
        <div><Imagem nome="macro-rotulo" alt="Rótulo redondo vinho com o nome VÉRÉLLE em foil dourado" {...q} /></div>
        <figcaption><b>Papel</b> Fosco ao toque, com relevo dourado.</figcaption>
      </figure>
      <figure className="m-liquido">
        <div><Imagem nome="macro-liquido" alt="Ondas de líquido dourado em movimento" largura={1920} altura={1200} /></div>
        <figcaption>O líquido decide <i>a cor do frasco.</i></figcaption>
      </figure>
    </section>
  );
}
