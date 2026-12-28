import { useEffect, useRef, useState } from "react";
import { Checkout } from "./camadas/Checkout";
import { Colecao } from "./camadas/Colecao";
import { Pagina } from "./camadas/Pagina";
import { Perfume } from "./camadas/Perfume";
import { Sacola } from "./camadas/Sacola";
import { Cabecalho } from "./componentes/Cabecalho";
import { SimboloV } from "./componentes/Marca";
import { useRota } from "./estado/rota";
import { useAberta } from "./estado/sacola";
import { gsap, iniciarRolagem, irPara, recorteV, reduzido, ScrollTrigger } from "./movimento";
import { Abertura } from "./secoes/Abertura";
import { Colecoes } from "./secoes/Colecoes";
import { Descoberta } from "./secoes/Descoberta";
import { Encerramento } from "./secoes/Encerramento";
import { Manifesto } from "./secoes/Manifesto";
import { Materia } from "./secoes/Materia";
import { Vitrine } from "./secoes/Vitrine";

/** Cortina de abertura: some quando o 3D está pronto ou, no máximo, em 5 s. */
function Cortina({ pronto, aoAbrir }: { pronto: boolean; aoAbrir: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fora, setFora] = useState(false);
  const abrir = useRef(aoAbrir);
  abrir.current = aoAbrir;
  useEffect(() => {
    if (!pronto) return;
    if (reduzido()) { setFora(true); abrir.current(); return; }
    const el = ref.current!, v = { p: 0 };
    const t = gsap.timeline({ onComplete: () => setFora(true) })
      .to(el.querySelector("svg"), { autoAlpha: 0, scale: 1.25, duration: 0.5, ease: "power2.in" }, 0.15)
      .add(() => abrir.current(), 0.55)
      .to(v, {
        p: 1, duration: 1.35, ease: "expo.inOut",
        // recorta um V vazado na cortina
        onUpdate: () => { el.style.maskImage = "none"; el.style.clipPath = furoV(v.p); },
      }, 0.45);
    return () => { t.kill(); };
  }, [pronto]);
  if (fora) return null;
  return <div ref={ref} className="carregando" role="status" aria-label="Carregando"><SimboloV /></div>;
}
function furoV(p: number) {
  const [a, b, c] = recorteV(p).slice(8, -1).split(",").map((s) => s.trim());
  return `polygon(evenodd, -200% 0%, -200% 100%, 300% 100%, 300% 0%, -200% 0%, ${a}, ${c}, ${b}, ${a}, -200% 0%)`;
}

export function App() {
  const rota = useRota();
  const sacolaAberta = useAberta();
  const [pronto, setPronto] = useState(false);
  const [aberta, setAberta] = useState(false);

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
      <Cortina pronto={pronto} aoAbrir={() => setAberta(true)} />
    </>
  );
}
