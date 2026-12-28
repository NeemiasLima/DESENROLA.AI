import { useEffect, useRef, type CSSProperties } from "react";
import { CartaoPerfume } from "../componentes/CartaoPerfume";
import { Fitas } from "../componentes/Fitas";
import { Imagem } from "../componentes/Imagem";
import { colecoes, perfumes, type Colecao } from "../dados/catalogo";
import { gsap, reduzido, SplitText } from "../movimento";

/**
 * Um capítulo por coleção. A campanha entra de ponta a ponta e, com a rolagem,
 * recolhe até virar um quadro ao lado do nome: sobra o campo de cor da coleção.
 */
function Capitulo({ c }: { c: Colecao }) {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      const montar = (alvo: string, deitado: boolean) => {
        const nome = SplitText.create(".cap-texto h3", { type: "lines,chars", mask: "lines", linesClass: "linha-nome" });
        // a foto desliza para o frasco cair dentro do quadro
        const esq = c.frasco === "esq";
        const pousa = deitado ? { scale: 0.9, x: esq ? "44vw" : 0, transformOrigin: esq ? "0% 58%" : "100% 58%" } : { scale: 1, x: 0, transformOrigin: "50% 50%" };
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".cap-palco", start: "top top", end: "bottom bottom", scrub: 0.8 } })
          .fromTo(".cap-foto", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: alvo, duration: 1, ease: "power2.inOut" }, 0.12)
          .fromTo(".cap-foto img", { scale: 1.1, x: 0, transformOrigin: pousa.transformOrigin }, { ...pousa, duration: 1, ease: "power2.inOut" }, 0.12)
          .from(nome.chars, { yPercent: 108, stagger: 0.035, duration: 0.42, ease: "power3.out" }, 0.62)
          .from(".cap-texto > :not(h3)", { autoAlpha: 0, y: 34, stagger: 0.07, duration: 0.35, ease: "power2.out" }, 0.8)
          .to({}, { duration: 0.25 });
        return () => nome.revert();
      };
      mm.add("(min-aspect-ratio: 1/1)", () => montar("inset(15% 4% 9% 46% round 20px)", true));
      mm.add("(max-aspect-ratio: 1/1)", () => montar("inset(9% 5% 45% 5% round 18px)", false));
      gsap.from(".cartao", { y: 90, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".cap-fila", start: "top 82%" } });
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={raiz} id={c.id} className={`capitulo ${c.tom}`} data-lugar={c.id} data-tom={c.tom} style={{ "--cor": c.cor, "--fita": c.fita } as CSSProperties} aria-labelledby={`t-${c.id}`}>
      {c.tom === "claro" && <Fitas cor={c.fita} />}
      <div className="cap-palco">
        <div className="cap-quadro">
          <div className="cap-foto"><Imagem nome={c.id} vertical alt={c.alt} largura={1920} altura={1200} /></div>
          <div className="cap-texto">
            <h3 id={`t-${c.id}`}>{c.nome}</h3>
            <p>{c.descricao}</p>
            <ul className="acorde" aria-label="Notas olfativas">{c.notas.map((n) => <li key={n}>{n}</li>)}</ul>
            <a className="botao" href={`#colecao-${c.id}`}>Conhecer {c.nome}</a>
          </div>
        </div>
      </div>
      <div className="cap-fila">{perfumes.filter((p) => p.colecao === c.id).map((p) => <CartaoPerfume key={p.id} p={p} />)}</div>
    </section>
  );
}

export function Colecoes() {
  return (
    <div id="colecoes">
      <h2 className="so-leitor">Coleções exclusivas</h2>
      {colecoes.map((c) => <Capitulo key={c.id} c={c} />)}
    </div>
  );
}
