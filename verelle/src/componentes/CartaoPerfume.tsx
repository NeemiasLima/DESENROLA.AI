import { colecao, familia, reais, type Perfume } from "../dados/catalogo";
import { sacola } from "../estado/sacola";
import { Imagem } from "./Imagem";

export function Notas({ p }: { p: Perfume }) {
  return (
    <dl className="notas">
      <div><dt>Saída</dt><dd>{p.saida.join(", ")}</dd></div>
      <div><dt>Corpo</dt><dd>{p.corpo.join(", ")}</dd></div>
      <div><dt>Fundo</dt><dd>{p.fundo.join(", ")}</dd></div>
    </dl>
  );
}

export function CartaoPerfume({ p }: { p: Perfume }) {
  return (
    <article className="cartao" data-flip-id={p.id}>
      <a className="cartao-foto" href={`#perfume-${p.id}`} aria-label={`Ver ${p.nome} em detalhe`}>
        <Imagem nome={p.id} alt={p.alt} largura={960} altura={1200} sizes="(max-width: 700px) 50vw, (max-width: 1100px) 45vw, 23vw" />
      </a>
      <div className="cartao-topo">
        <h3><a href={`#perfume-${p.id}`} tabIndex={-1}>{p.nome}</a></h3>
        <p>{colecao(p.colecao).nome}, {familia(p.familia).nome.toLowerCase()}</p>
      </div>
      <Notas p={p} />
      <div className="cartao-pe">
        <p><b>{reais(p.precos[100])}</b> 100 ml</p>
        <button className="botao-linha" onClick={() => sacola.adicionar(p.id, 100)} aria-label={`Adicionar ${p.nome} 100 ml à sacola`}>Adicionar</button>
      </div>
    </article>
  );
}
