import type { CSSProperties, PointerEvent } from "react";
import { colecao, familia, reais, type Perfume } from "../dados/catalogo";
import { sacola } from "../estado/sacola";
import { Mais } from "./Icones";
import { Recorte } from "./Imagem";

/** A tinta nasce no ponto em que o cursor entra e se recolhe por onde ele sai. */
function origem(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
  e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
}

export function CartaoPerfume({ p }: { p: Perfume }) {
  return (
    <article className="cartao" style={{ "--cartao": p.cartao, "--tinta": p.tinta, "--luz": p.palco[0] } as CSSProperties}>
      <div className="cartao-palco" onPointerEnter={origem} onPointerLeave={origem} data-ver>
        <i className="tinta t1" /><i className="tinta t2" />
        <span className="chip">{familia(p.familia).nome}</span>
        <Recorte nome={p.id} className="cartao-frasco" />
        <a className="cartao-link" href={`#perfume-${p.id}`} aria-label={`Ver ${p.nome} em detalhe`}><span className="ver-pilula">Ver detalhes</span></a>
        <button className="cartao-mais" onClick={() => sacola.adicionar(p.id, 100)} aria-label={`Adicionar ${p.nome} 100 ml à sacola`}><Mais /></button>
      </div>
      <div className="cartao-topo">
        <h3>{p.nome}</h3>
        <b>{reais(p.precos[100])}</b>
        <p>{colecao(p.colecao).nome}, 100 ml</p>
      </div>
      <dl className="cartao-notas">
        <div><dt>Saída</dt><dd>{p.saida.join(", ")}</dd></div>
        <div><dt>Corpo</dt><dd>{p.corpo.join(", ")}</dd></div>
        <div><dt>Fundo</dt><dd>{p.fundo.join(", ")}</dd></div>
      </dl>
    </article>
  );
}
