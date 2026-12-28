import { useEffect, useState } from "react";
import { Checkout } from "./camadas/Checkout";
import { Colecao } from "./camadas/Colecao";
import { Pagina } from "./camadas/Pagina";
import { Perfume } from "./camadas/Perfume";
import { Sacola } from "./camadas/Sacola";
import { Cabecalho } from "./componentes/Cabecalho";
import { Cursor } from "./componentes/Cursor";
import { Nevoa } from "./componentes/Nevoa";
import { useRota } from "./estado/rota";
import { useAberta } from "./estado/sacola";
import { iniciarRolagem, irPara, ScrollTrigger } from "./movimento";
import { Abertura } from "./secoes/Abertura";
import { Colecoes } from "./secoes/Colecoes";
import { Descoberta } from "./secoes/Descoberta";
import { Encerramento } from "./secoes/Encerramento";
import { Manifesto } from "./secoes/Manifesto";
import { Materia } from "./secoes/Materia";
import { Vitrine } from "./secoes/Vitrine";

export function App() {
  const rota = useRota();
  const sacolaAberta = useAberta();
  const [pronto, setPronto] = useState(false);
  const [aberta, setAberta] = useState(false);
  const [nevoa, setNevoa] = useState(true);
  // link direto para um perfume ou seção não passa pela abertura
  const [direto] = useState(() => location.hash.length > 1 && location.hash !== "#topo");

  useEffect(iniciarRolagem, []);
  useEffect(() => {
    const t = setTimeout(() => setPronto(true), 5000);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    // endereço que aponta para uma seção (#perfumes)
    const h = location.hash.slice(1);
    if (aberta && h && document.getElementById(h) && h !== "topo") irPara(h, true);
  }, [aberta]);

  return (
    <>
      <a className="pular" href="#perfumes" onClick={(e) => { e.preventDefault(); irPara("perfumes", true); }}>Pular para os perfumes</a>
      <Cabecalho />
      <main>
        <Abertura aoCarregar={() => setPronto(true)} aberta={aberta} />
        <Manifesto />
        <Colecoes />
        <Materia />
        <Descoberta />
        <Vitrine />
      </main>
      <Encerramento />
      {rota.tipo === "colecao" && <Colecao id={rota.id} />}
      {rota.tipo === "perfume" && <Perfume id={rota.id} />}
      {rota.tipo === "pagina" && <Pagina id={rota.id} />}
      {rota.tipo === "checkout" && <Checkout />}
      {sacolaAberta && <Sacola />}
      {nevoa && <Nevoa pronto={pronto} direto={direto} aoAbrir={() => setAberta(true)} aoSair={() => setNevoa(false)} />}
      <Cursor />
    </>
  );
}
