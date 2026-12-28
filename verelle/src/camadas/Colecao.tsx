import { useEffect, useRef } from "react";
import { CartaoPerfume } from "../componentes/CartaoPerfume";
import { Dialogo } from "../componentes/Dialogo";
import { Imagem } from "../componentes/Imagem";
import { colecoes, perfumes, type ColecaoId } from "../dados/catalogo";
import { fecharCamada } from "../estado/rota";
import { gsap, recorteV, reduzido, revelar } from "../movimento";
import { BarraCamada } from "./BarraCamada";

export function Colecao({ id }: { id: ColecaoId }) {
  const i = colecoes.findIndex((c) => c.id === id);
  const c = colecoes[i], prox = colecoes[(i + 1) % colecoes.length];
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    raiz.current!.closest("dialog")!.scrollTop = 0;
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      const v = { p: 0.05 }, capa = raiz.current!.querySelector<HTMLElement>(".colecao-capa")!;
      gsap.to(v, { p: 1, duration: 1.3, ease: "expo.inOut", onUpdate: () => { capa.style.clipPath = recorteV(v.p); }, onComplete: () => { capa.style.clipPath = ""; } });
      gsap.from(capa.querySelector("img"), { scale: 1.15, duration: 2.2, ease: "expo.out", clearProps: "transform" });
      revelar(raiz.current!.querySelector("h1")!, { delay: 0.6 });
    }, raiz);
    return () => ctx.revert();
  }, [id]);
  return (
    <Dialogo rotulo={`Coleção ${c.nome}`} className="camada colecao" aoFechar={fecharCamada}>
      <BarraCamada />
      <div ref={raiz} key={c.id} style={{ ["--cor" as string]: c.cor }} className={`colecao-corpo ${c.tom}`}>
        <div className={`colecao-capa ${c.frasco}`}>
          <Imagem nome={c.id} vertical prioridade alt={c.alt} largura={1920} altura={1200} />
          <h1>{c.nome}</h1>
        </div>
        <div className="colecao-historia">
          <div>{c.historia.map((h) => <p key={h}>{h}</p>)}</div>
          <ul className="acorde" aria-label="Notas olfativas">{c.notas.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
        <div className="dupla">{perfumes.filter((p) => p.colecao === c.id).map((p) => <CartaoPerfume key={p.id} p={p} />)}</div>
        <a className={`proxima ${prox.frasco}`} href={`#colecao-${prox.id}`}>
          <Imagem nome={prox.id} alt="" largura={1920} altura={1200} />
          <span>Próxima coleção <b>{prox.nome}</b></span>
        </a>
      </div>
    </Dialogo>
  );
}
