import { useEffect, useRef, useState } from "react";
import { Imagem } from "../componentes/Imagem";
import { colecoes } from "../dados/catalogo";
import { gsap, irPara, recorteV, reduzido } from "../movimento";

/** Quatro capítulos empilhados. Cada um entra por um V que se abre sobre o anterior. */
export function Colecoes() {
  const raiz = useRef<HTMLElement>(null);
  const [ativa, setAtiva] = useState(0);
  const linha = useRef<gsap.core.Timeline | null>(null);
  const parado = reduzido();

  useEffect(() => {
    if (parado) return;
    const ctx = gsap.context(() => {
      const paineis = gsap.utils.toArray<HTMLElement>(".capitulo");
      const n = paineis.length;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: raiz.current, start: "top top", end: "bottom bottom", scrub: 0.7,
          onUpdate: (s) => setAtiva(Math.min(n - 1, Math.floor(s.progress * (linha.current?.duration() ?? 0) + 0.35))),
        },
      });
      linha.current = tl;
      // o capítulo i está em repouso por volta do tempo i + 0.15
      paineis.forEach((p, i) => {
        const img = p.querySelector("img"), textos = p.querySelectorAll(".capitulo-texto > *");
        if (i > 0) {
          const v = { p: 0 }, fio = p.previousElementSibling as HTMLElement;
          const aplicar = () => { p.style.clipPath = recorteV(v.p); fio.style.clipPath = recorteV(v.p + (v.p > 0 && v.p < 1 ? 0.004 : 0)); };
          aplicar();
          tl.to(v, { p: 1, duration: 0.62, ease: "power1.inOut", onUpdate: aplicar }, i - 0.66)
            .from(textos, { autoAlpha: 0, y: 46, stagger: 0.035, duration: 0.2, ease: "power2.out" }, i - 0.26);
        }
        tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: i === n - 1 ? 1 : 1.3 }, Math.max(0, i - 0.66));
        if (i < n - 1) tl.to(textos, { autoAlpha: 0, y: -36, stagger: 0.02, duration: 0.14, ease: "power1.in" }, i + 0.33);
      });
      tl.to({}, { duration: 0.3 }, n - 1);
      gsap.from(".capitulo:first-of-type .capitulo-texto > *", {
        autoAlpha: 0, y: 46, stagger: 0.09, duration: 1.1, immediateRender: false,
        scrollTrigger: { trigger: raiz.current, start: "top 45%", toggleActions: "play none none reverse" },
      });
    }, raiz);
    return () => ctx.revert();
  }, [parado]);

  const ir = (i: number) => {
    const el = raiz.current!;
    if (parado) return el.querySelectorAll(".capitulo")[i].scrollIntoView();
    const tl = linha.current!, st = tl.scrollTrigger!;
    irPara(st.start + ((st.end - st.start) * (i ? i + 0.15 : 0.02)) / tl.duration());
  };

  return (
    <section ref={raiz} id="colecoes" className={`colecoes${parado ? " parada" : ""}`} aria-labelledby="t-colecoes">
      <div className="palco-colecoes">
        <h2 id="t-colecoes" className="so-leitor">Coleções exclusivas</h2>
        {colecoes.map((c, i) => [
          i > 0 && !parado && <div key={`f-${c.id}`} className="fio" aria-hidden="true" />,
          <article key={c.id} className={`capitulo ${c.lado}`} aria-hidden={!parado && i !== ativa} inert={!parado && i !== ativa}>
            <Imagem nome={c.id} vertical alt={c.alt} largura={1920} altura={1200} />
            <div className="capitulo-texto">
              <h3>{c.nome}</h3>
              <p>{c.descricao}</p>
              <ul className="acorde" aria-label="Notas olfativas">{c.notas.map((n) => <li key={n}>{n}</li>)}</ul>
              <a className="botao" href={`#colecao-${c.id}`}>Conhecer {c.nome}</a>
            </div>
          </article>,
        ])}
        {!parado && (
          <nav className="indice" aria-label="Coleções">
            {colecoes.map((c, i) => <button key={c.id} onClick={() => ir(i)} aria-current={i === ativa || undefined}>{c.nome}</button>)}
          </nav>
        )}
      </div>
    </section>
  );
}
