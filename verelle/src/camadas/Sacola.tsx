import { Dialogo } from "../componentes/Dialogo";
import { Recorte } from "../componentes/Imagem";
import { Quantidade } from "../componentes/Quantidade";
import { perfume, reais } from "../dados/catalogo";
import { contar, sacola, subtotal, useItens } from "../estado/sacola";
import { irPara } from "../movimento";
import { fecharCamada } from "../estado/rota";

export function Sacola() {
  const itens = useItens();
  return (
    <Dialogo rotulo="Sacola" className="sacola" aoFechar={sacola.fechar}>
      <div className="sacola-topo"><h2>Sacola</h2><button className="fechar" onClick={sacola.fechar}>Fechar</button></div>
      {itens.length ? (
        <>
          <ul className="itens">
            {itens.map((i) => {
              const p = perfume(i.id)!;
              return (
                <li key={`${i.id}-${i.volume}`}>
                  <div className="item-foto" style={{ background: p.cartao }}><Recorte nome={i.id} /></div>
                  <div>
                    <h3>{p.nome}</h3>
                    <p>{i.volume} ml</p>
                    <Quantidade valor={i.qtd} mudar={(n) => sacola.mudar(i.id, i.volume, n)} nome={`${p.nome} ${i.volume} ml`} />
                  </div>
                  <div className="item-fim">
                    <p>{reais(p.precos[i.volume] * i.qtd)}</p>
                    <button className="botao-linha" onClick={() => sacola.remover(i.id, i.volume)} aria-label={`Remover ${p.nome} ${i.volume} ml`}>Remover</button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="sacola-pe">
            <p className="subtotal" aria-live="polite"><span>Subtotal, {contar(itens)} {contar(itens) === 1 ? "item" : "itens"}</span><b>{reais(subtotal(itens))}</b></p>
            <a className="botao" href="#checkout" onClick={sacola.fechar}>Ir para o checkout</a>
            <p className="nota-demo">Checkout demonstrativo: nada é cobrado.</p>
          </div>
        </>
      ) : (
        <div className="sacola-vazia">
          <p>Sua sacola está vazia.</p>
          <button className="botao" onClick={() => { sacola.fechar(); fecharCamada(); setTimeout(() => irPara("perfumes"), 60); }}>Ver os perfumes</button>
        </div>
      )}
    </Dialogo>
  );
}
