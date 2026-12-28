import { useEffect, useRef } from "react";
import { Imagem } from "../componentes/Imagem";
import { gsap, reduzido, SplitText } from "../movimento";

export function Manifesto() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      SplitText.create(".manifesto-frase", {
        type: "words", autoSplit: true,
        onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.12 }, {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: ".manifesto-frase", start: "top 78%", end: "bottom 48%", scrub: 0.6 },
        }),
      });
      gsap.fromTo(".manifesto img", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: raiz.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={raiz} className="manifesto" data-lugar="manifesto" data-tom="escuro" aria-label="Manifesto">
      <Imagem nome="macro-seda" alt="" largura={1920} altura={1200} />
      <p className="manifesto-frase">Toda memória <i>tem um cheiro.</i> A VÉRÉLLE compõe para os dias que você <i>vai querer lembrar.</i></p>
    </section>
  );
}
