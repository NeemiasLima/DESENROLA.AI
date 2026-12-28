import { useLayoutEffect, useRef } from "react";
import { CartaoPerfume } from "../componentes/CartaoPerfume";
import { colecoes, familias, perfumes } from "../dados/catalogo";
import { filtrar, useFiltro } from "../estado/rota";
import { Flip, gsap, reduzido, ScrollTrigger } from "../movimento";

type Estado = ReturnType<typeof Flip.getState>;

export function Vitrine() {
  const grade = useRef<HTMLDivElement>(null);
  const estado = useRef<Estado | null>(null);
  const { colecao, familia } = useFiltro();
  const lista = perfumes.filter((p) => (!colecao || p.colecao === colecao) && (!familia || p.familia === familia));

  const mudar = (f: Parameters<typeof filtrar>[0]) => {
    if (!reduzido()) estado.current = Flip.getState(grade.current!.querySelectorAll(".cartao"));
    filtrar(f);
  };

  useLayoutEffect(() => {
    if (estado.current) {
      Flip.from(estado.current, {
        targets: grade.current!.querySelectorAll(".cartao"), duration: 0.8, ease: "expo.out",
        onEnter: (e) => gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.6 }),
      });
      estado.current = null;
    }
    ScrollTrigger.refresh();
  }, [colecao, familia]);

  const grupo = <T extends string>(titulo: string, atual: T | null, ops: { id: T; nome: string }[], aplicar: (v: T | null) => void) => (
    <div className="filtro" role="group" aria-label={titulo}>
      <span>{titulo}</span>
      <div>
        <button aria-pressed={!atual} onClick={() => aplicar(null)}>Todas</button>
        {ops.map((o) => <button key={o.id} aria-pressed={atual === o.id} onClick={() => aplicar(o.id)}>{o.nome}</button>)}
      </div>
    </div>
  );

  return (
    <section id="perfumes" className="vitrine" aria-labelledby="t-perfumes">
      <div className="vitrine-topo">
        <h2 id="t-perfumes">Os perfumes</h2>
        <div className="filtros">
          {grupo("Coleção", colecao, colecoes, (v) => mudar({ colecao: v }))}
          {grupo("Família", familia, familias, (v) => mudar({ familia: v }))}
        </div>
      </div>
      <p className="so-leitor" aria-live="polite">{lista.length} {lista.length === 1 ? "perfume" : "perfumes"}</p>
      <div className="grade" ref={grade}>
        {lista.map((p) => <CartaoPerfume key={p.id} p={p} />)}
        {!lista.length && (
          <div className="vazio">
            <p>Nenhum perfume cruza essa coleção com essa família.</p>
            <button className="botao-linha" onClick={() => mudar({ colecao: null, familia: null })}>Limpar filtros</button>
          </div>
        )}
      </div>
      <p className="nota-demo">Preços demonstrativos. A VÉRÉLLE é uma marca fictícia e nada aqui é cobrado.</p>
    </section>
  );
}
