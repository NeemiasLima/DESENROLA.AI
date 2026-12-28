import { Dialogo } from "../componentes/Dialogo";
import { SimboloV } from "../componentes/Marca";
import { institucional } from "../dados/institucional";
import { fecharCamada } from "../estado/rota";
import { BarraCamada } from "./BarraCamada";

export function Pagina({ id }: { id: string }) {
  const p = institucional.find((x) => x.id === id)!;
  return (
    <Dialogo rotulo={p.titulo} className="camada pagina" aoFechar={fecharCamada}>
      <BarraCamada />
      <article>
        <h1>{p.titulo}</h1>
        <p className="pagina-intro">{p.intro}</p>
        <dl>{p.blocos.map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{x}</dd></div>)}</dl>
        <nav aria-label="Outras páginas">{institucional.filter((x) => x.id !== id).map((x) => <a key={x.id} href={`#${x.id}`}>{x.titulo}</a>)}</nav>
      </article>
      <SimboloV className="pagina-v" />
    </Dialogo>
  );
}
