import { useState } from "react";
import { Dialogo } from "../componentes/Dialogo";
import { SimboloV } from "../componentes/Marca";
import { perfume, reais } from "../dados/catalogo";
import { fecharCamada } from "../estado/rota";
import { sacola, subtotal, useItens } from "../estado/sacola";
import { BarraCamada } from "./BarraCamada";

const CAMPOS = [
  ["nome", "Nome completo", "name", "text"], ["email", "E-mail", "email", "email"],
  ["cep", "CEP", "postal-code", "text"], ["cidade", "Cidade", "address-level2", "text"], ["endereco", "Endereço e número", "street-address", "text"],
] as const;

export function Checkout() {
  const itens = useItens();
  const [feito, setFeito] = useState(false);
  const [presente, setPresente] = useState(false);
  return (
    <Dialogo rotulo="Checkout demonstrativo" className="camada checkout" aoFechar={fecharCamada}>
      <BarraCamada />
      {feito ? (
        <div className="checkout-fim" role="status">
          <SimboloV />
          <h1>A demonstração termina aqui.</h1>
          <p>Nenhum pedido foi criado, nada foi cobrado e os dados digitados não saíram do seu navegador.</p>
          <button className="botao" onClick={fecharCamada}>Voltar à maison</button>
        </div>
      ) : !itens.length ? (
        <div className="checkout-fim">
          <h1>Sua sacola está vazia.</h1>
          <button className="botao" onClick={fecharCamada}>Voltar à maison</button>
        </div>
      ) : (
        <form className="checkout-corpo" onSubmit={(e) => { e.preventDefault(); sacola.esvaziar(); setFeito(true); }}>
          <div className="checkout-dados">
            <h1>Checkout demonstrativo</h1>
            <p>Esta etapa mostra como seria a compra. Não pedimos cartão e nada é enviado.</p>
            {CAMPOS.map(([id, r, ac, t]) => (
              <label key={id} className={`campo c-${id}`} htmlFor={`ck-${id}`}><span>{r}</span><input id={`ck-${id}`} name={id} type={t} autoComplete={ac} required inputMode={id === "cep" ? "numeric" : undefined} pattern={id === "cep" ? "\\d{5}-?\\d{3}" : undefined} title={id === "cep" ? "Use 8 números, como 01000-000" : undefined} /></label>
            ))}
            <label className="marcar"><input type="checkbox" id="ck-presente" checked={presente} onChange={(e) => setPresente(e.target.checked)} /> <span>Embrulhar para presente, sem custo</span></label>
          </div>
          <aside className="resumo" aria-label="Resumo">
            <ul>{itens.map((i) => <li key={`${i.id}${i.volume}`}><span>{i.qtd} × {perfume(i.id)!.nome}, {i.volume} ml</span><b>{reais(perfume(i.id)!.precos[i.volume] * i.qtd)}</b></li>)}</ul>
            <p><span>Envio demonstrativo</span><b>{reais(0)}</b></p>
            <p className="total"><span>Total</span><b>{reais(subtotal(itens))}</b></p>
            <button className="botao" type="submit">Concluir demonstração</button>
          </aside>
        </form>
      )}
    </Dialogo>
  );
}
