import { useEffect, useRef } from "react";
import { CartaoPerfume } from "../componentes/CartaoPerfume";
import { Imagem } from "../componentes/Imagem";
import { Trilho } from "../componentes/Trilho";
import { colecoes, familias, perfumes } from "../dados/catalogo";
import { useFavoritos } from "../estado/favoritos";
import { filtrar, useFiltro } from "../estado/rota";
import { gsap, reduzido, revelar, ScrollTrigger } from "../movimento";

export function Vitrine() {
  const raiz = useRef<HTMLElement>(null);
  const { colecao, familia, favoritos: soFav } = useFiltro();
  const favoritos = useFavoritos();
  const lista = perfumes.filter((p) => (!colecao || p.colecao === colecao) && (!familia || p.familia === familia) && (!soFav || favoritos.includes(p.id)));
  const chave = `${colecao}-${familia}-${soFav}`;
  const primeira = useRef(true);

  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      revelar(raiz.current!.querySelector("h2")!, { scrollTrigger: { trigger: raiz.current, start: "top 60%" } });
      gsap.fromTo(".vitrine-foto img", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".vitrine-foto", start: "top bottom", end: "bottom top", scrub: true } });
    }, raiz);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    ScrollTrigger.refresh();
    if (reduzido()) return;
    const t = gsap.from(raiz.current!.querySelectorAll(".cartao"), { autoAlpha: 0, x: 60, duration: 0.8, stagger: 0.05, ease: "expo.out" });
    return () => { t.revert(); };
  }, [chave]);

  const grupo = <T extends string>(titulo: string, atual: T | null, ops: { id: T; nome: string }[], aplicar: (v: T | null) => void) => (
    <div className="filtro" role="group" aria-label={titulo}>
      {ops.map((o) => <button key={o.id} aria-pressed={atual === o.id} onClick={() => aplicar(atual === o.id ? null : o.id)}>{o.nome}</button>)}
    </div>
  );

  return (
    <section ref={raiz} id="perfumes" className="vitrine" data-lugar="perfumes" data-tom="claro" aria-labelledby="t-perfumes">
      <div className="vitrine-topo">
        <div>
          <h2 id="t-perfumes">Perfumaria</h2>
          <p>Oito perfumes, quatro frascos. Escolha pela coleção ou pela família e gire cada um em 3D.</p>
        </div>
        <div className="vitrine-foto"><Imagem nome="linha" alt="Os quatro frascos da VÉRÉLLE lado a lado: coluna, disco, bloco e gema" largura={1600} altura={940} sizes="(max-width: 860px) 90vw, 44vw" /><span className="chip">{lista.length} {lista.length === 1 ? "perfume" : "perfumes"}</span></div>
      </div>
      <div className="filtros">
        {grupo("Coleção", colecao, colecoes, (v) => filtrar({ colecao: v }))}
        {grupo("Família olfativa", familia, familias, (v) => filtrar({ familia: v }))}
        {(favoritos.length > 0 || soFav) && <div className="filtro"><button aria-pressed={soFav} onClick={() => filtrar({ favoritos: !soFav })}>Favoritos ({favoritos.length})</button></div>}
      </div>
      <p className="so-leitor" aria-live="polite">{lista.length} {lista.length === 1 ? "perfume" : "perfumes"}</p>
      {lista.length ? <Trilho rotulo="Perfumes" chave={chave}>{lista.map((p) => <CartaoPerfume key={p.id} p={p} />)}</Trilho> : (
        <div className="vazio">
          <p>Nenhum perfume cruza esses filtros.</p>
          <button className="botao" onClick={() => filtrar({ colecao: null, familia: null, favoritos: false })}>Limpar filtros</button>
        </div>
      )}
      <p className="nota-demo">Preços demonstrativos. A VÉRÉLLE é uma marca fictícia e nada aqui é cobrado.</p>
    </section>
  );
}
