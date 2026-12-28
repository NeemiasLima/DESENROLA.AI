import { BotaoSacola } from "../componentes/Cabecalho";
import { Logotipo } from "../componentes/Marca";
import { fecharCamada } from "../estado/rota";

export function BarraCamada() {
  return (
    <div className="barra">
      <button className="fechar" onClick={fecharCamada}>Fechar</button>
      <span className="logo"><Logotipo /></span>
      <BotaoSacola />
    </div>
  );
}
