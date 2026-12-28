import { useLayoutEffect, useRef, useState } from "react";
import { colecoes } from "../dados/catalogo";
import { contar, sacola, useItens } from "../estado/sacola";
import { irPara } from "../movimento";
import { useLugar } from "../navegacao";
import { Dialogo } from "./Dialogo";
import { alternarSom, useSom } from "../som";
import { Bolsa, Som } from "./Icones";
import { Logotipo, SimboloV } from "./Marca";

const ITENS: [string, string][] = [...colecoes.map((c): [string, string] => [c.id, c.nome]), ["descoberta", "Descoberta"], ["perfumes", "Perfumaria"]];

export function BotaoSacola() {
  const n = contar(useItens());
  return (
    <button className="botao-sacola" onClick={sacola.abrir} aria-label={`Abrir sacola, ${n} ${n === 1 ? "item" : "itens"}`}>
      <Bolsa />{n > 0 && <span aria-hidden="true">{n}</span>}
    </button>
  );
}

export function Cabecalho() {
  const [menu, setMenu] = useState(false);
  const lugar = useLugar();
  const som = useSom();
  const nav = useRef<HTMLElement>(null);
  const pilula = useRef<HTMLElement>(null);

  // a pílula desliza até o item ativo
  useLayoutEffect(() => {
    const ajustar = () => {
      const a = nav.current!.querySelector<HTMLElement>("[aria-current]"), p = pilula.current!;
      p.style.opacity = a ? "1" : "0";
      if (a) { p.style.width = `${a.offsetWidth}px`; p.style.transform = `translateX(${a.offsetLeft}px)`; }
    };
    ajustar();
    document.fonts.ready.then(ajustar);
    addEventListener("resize", ajustar);
    return () => removeEventListener("resize", ajustar);
  }, [lugar.id]);

  const ir = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenu(false);
    requestAnimationFrame(() => irPara(id));
  };

  return (
    <header className={`cabecalho ${lugar.tom}${lugar.id === "topo" ? " no-topo" : ""}`}>
      <a className="logo" href="#topo" onClick={ir("topo")} aria-label="VÉRÉLLE, voltar ao início"><Logotipo /></a>
      <nav className="nav-larga" aria-label="Principal" ref={nav}>
        <i ref={pilula} className="pilula" aria-hidden="true" />
        {ITENS.map(([id, t]) => <a key={id} href={`#${id}`} onClick={ir(id)} aria-current={lugar.id === id || undefined}>{t}</a>)}
      </nav>
      <div className="acoes">
        <a className="so-largo" href="#maison">A maison</a>
        <button className="botao-som" onClick={alternarSom} aria-pressed={som} aria-label="Som da névoa" title={som ? "Desligar som" : "Ligar som"}><Som ligado={som} /></button>
        <BotaoSacola />
        <button className="botao-menu" onClick={() => setMenu(true)} aria-expanded={menu}>Menu</button>
      </div>
      {menu && (
        <Dialogo rotulo="Menu" className="menu" aoFechar={() => setMenu(false)}>
          <button className="fechar" onClick={() => setMenu(false)} aria-label="Fechar menu">Fechar</button>
          <nav aria-label="Menu">
            {ITENS.map(([id, t], i) => <a key={id} href={`#${id}`} onClick={ir(id)} className={i % 2 ? "it" : undefined}>{t}</a>)}
            <a href="#maison" onClick={() => setMenu(false)}>A maison</a>
          </nav>
          <SimboloV className="menu-v" />
        </Dialogo>
      )}
    </header>
  );
}
