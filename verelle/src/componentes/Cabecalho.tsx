import { useEffect, useState } from "react";
import { contar, sacola, useItens } from "../estado/sacola";
import { irPara } from "../movimento";
import { Dialogo } from "./Dialogo";
import { Logotipo, SimboloV } from "./Marca";

export const SECOES = [["colecoes", "Coleções"], ["descoberta", "Descoberta"], ["perfumes", "Perfumes"]] as const;

export function BotaoSacola() {
  const n = contar(useItens());
  return (
    <button className="botao-sacola" onClick={sacola.abrir} aria-label={`Abrir sacola, ${n} ${n === 1 ? "item" : "itens"}`}>
      Sacola <span aria-hidden="true">{n}</span>
    </button>
  );
}

export function Cabecalho() {
  const [menu, setMenu] = useState(false);
  const [claro, setClaro] = useState(false);
  const [sumido, setSumido] = useState(false);

  useEffect(() => {
    // o cabeçalho troca de cor sobre a vitrine creme e recolhe ao descer
    let y = scrollY;
    const ver = () => {
      const v = document.getElementById("perfumes")?.getBoundingClientRect();
      setClaro(!!v && v.top < 40 && v.bottom > 40);
      if (Math.abs(scrollY - y) > 6) { setSumido(scrollY > y && scrollY > innerHeight * 0.6); y = scrollY; }
    };
    ver();
    addEventListener("scroll", ver, { passive: true });
    return () => removeEventListener("scroll", ver);
  }, []);

  const ir = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenu(false);
    requestAnimationFrame(() => irPara(id));
  };

  return (
    <header className={`cabecalho${claro ? " claro" : ""}${sumido ? " sumido" : ""}`}>
      <nav className="nav-larga" aria-label="Principal">
        {SECOES.map(([id, t]) => <a key={id} href={`#${id}`} onClick={ir(id)}>{t}</a>)}
        <a href="#maison">A maison</a>
      </nav>
      <button className="botao-menu" onClick={() => setMenu(true)} aria-expanded={menu}>Menu</button>
      <a className="logo" href="#topo" onClick={ir("topo")} aria-label="VÉRÉLLE, voltar ao início"><Logotipo /></a>
      <BotaoSacola />
      {menu && (
        <Dialogo rotulo="Menu" className="menu" aoFechar={() => setMenu(false)}>
          <button className="fechar" onClick={() => setMenu(false)}>Fechar</button>
          <nav aria-label="Menu">
            {SECOES.map(([id, t]) => <a key={id} href={`#${id}`} onClick={ir(id)}>{t}</a>)}
            <a href="#maison" onClick={() => setMenu(false)}>A maison</a>
          </nav>
          <SimboloV className="menu-v" />
        </Dialogo>
      )}
    </header>
  );
}
