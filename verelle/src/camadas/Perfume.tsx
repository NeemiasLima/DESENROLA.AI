import { useEffect, useRef, useState } from "react";
import { Notas } from "../componentes/CartaoPerfume";
import { Dialogo } from "../componentes/Dialogo";
import { Imagem } from "../componentes/Imagem";
import { Quantidade } from "../componentes/Quantidade";
import { colecao, familia, perfumes, reais, type PerfumeId, type Volume } from "../dados/catalogo";
import { fecharCamada } from "../estado/rota";
import { sacola } from "../estado/sacola";
import { gsap, recorteV, reduzido, revelar } from "../movimento";
import type { CenaPalco } from "../tres/cenaPalco";
import { BarraCamada } from "./BarraCamada";

export function Perfume({ id }: { id: PerfumeId }) {
  const p = perfumes.find((x) => x.id === id)!;
  const [volume, setVolume] = useState<Volume>(100);
  const [qtd, setQtd] = useState(1);
  const [vista, setVista] = useState<"3d" | "foto">("3d");
  const [tem3d, setTem3d] = useState(true);
  const tela = useRef<HTMLCanvasElement>(null);
  const cena = useRef<CenaPalco | null>(null);
  const texto = useRef<HTMLDivElement>(null);
  const cortina = useRef<HTMLDivElement>(null);
  const idAtual = useRef(id);
  const primeira = useRef(true);
  idAtual.current = id;

  useEffect(() => {
    let vivo = true, ro: ResizeObserver | null = null;
    Promise.all([import("../tres/cenaPalco"), import("../tres/estudio")]).then(async ([m, e]) => {
      if (!vivo) return;
      if (!e.temWebGL()) return setTem3d(false);
      const c = tela.current!;
      const s = new m.CenaPalco(c, idAtual.current);
      cena.current = s;
      const medir = () => c.clientWidth && s.tamanho(c.clientWidth, c.clientHeight);
      medir();
      ro = new ResizeObserver(medir);
      ro.observe(c);
      await s.mostrar(idAtual.current);
    }).catch((err) => { console.error("Palco 3D indisponível:", err); if (vivo) setTem3d(false); });
    return () => { vivo = false; ro?.disconnect(); cena.current?.descartar(); cena.current = null; };
  }, []);

  useEffect(() => {
    setQtd(1);
    // centraliza a miniatura sem mexer na rolagem da camada
    const marca = document.querySelector<HTMLElement>(".regua [aria-current]"), regua = marca?.parentElement;
    if (marca && regua) regua.scrollLeft = marca.offsetLeft - (regua.clientWidth - marca.offsetWidth) / 2;
    texto.current!.closest("dialog")!.scrollTop = 0;
    const falhou = () => setTem3d(false);
    if (reduzido()) { if (!primeira.current) cena.current?.mostrar(id).catch(falhou); primeira.current = false; return; }
    const ctx = gsap.context(() => {
      if (primeira.current) { primeira.current = false; }
      else {
        // varredura em V na cor do próximo perfume; a troca acontece por trás dela
        const v = { p: 0 }, el = cortina.current!;
        gsap.timeline()
          .set(el, { opacity: 1 })
          .to(v, { p: 1, duration: 0.7, ease: "expo.inOut", onUpdate: () => { el.style.clipPath = recorteV(v.p); } })
          .add(() => { cena.current?.mostrar(id).catch(falhou); })
          .to(el, { opacity: 0, duration: 0.7, ease: "power2.out" }, "+=0.12");
      }
      revelar(texto.current!.querySelector("h1")!, { delay: 0.35 });
      gsap.from(texto.current!.querySelectorAll(":scope > :not(h1)"), { autoAlpha: 0, y: 22, stagger: 0.06, duration: 1, delay: 0.5 });
    });
    return () => ctx.revert();
  }, [id]);

  return (
    <Dialogo rotulo={p.nome} className="camada perfume" aoFechar={fecharCamada}>
      <div className="perfume-fundo" style={{ ["--a" as string]: p.palco[0], ["--b" as string]: p.palco[1] }} />
      <BarraCamada />
      <div className="perfume-visual">
        <canvas ref={tela} hidden={vista === "foto" || !tem3d} tabIndex={0} role="img" aria-label={`${p.nome} em 3D. Arraste ou use as setas para girar.`} />
        {(vista === "foto" || !tem3d) && <Imagem key={p.id} nome={p.id} alt={p.alt} largura={960} altura={1200} sizes="50vw" prioridade className="perfume-foto" />}
        <div ref={cortina} className="cortina" style={{ background: p.palco[0] }} aria-hidden="true" />
        {tem3d && (
          <div className="vistas" role="group" aria-label="Visualização">
            <button aria-pressed={vista === "3d"} onClick={() => setVista("3d")}>Girar em 3D</button>
            <button aria-pressed={vista === "foto"} onClick={() => setVista("foto")}>Ver campanha</button>
          </div>
        )}
      </div>
      <div className="perfume-texto" ref={texto} key={p.id}>
        <h1>{p.nome}</h1>
        <p className="perfume-linha"><a href={`#colecao-${p.colecao}`}>{colecao(p.colecao).nome}</a>, {familia(p.familia).nome.toLowerCase()}</p>
        <p className="perfume-resumo">{p.resumo}</p>
        <Notas p={p} />
        <fieldset className="volumes">
          <legend>Volume</legend>
          {([50, 100] as const).map((v) => (
            <label key={v}><input type="radio" name="volume" checked={volume === v} onChange={() => setVolume(v)} /><span>{v} ml</span></label>
          ))}
        </fieldset>
        <div className="compra">
          <p className="preco" aria-live="polite">{reais(p.precos[volume] * qtd)}</p>
          <Quantidade valor={qtd} mudar={(n) => setQtd(Math.max(1, n))} nome={p.nome} />
          <button className="botao" onClick={() => sacola.adicionar(p.id, volume, qtd)}>Adicionar à sacola</button>
        </div>
      </div>
      <nav className="regua" aria-label="Todos os perfumes">
        {perfumes.map((x) => (
          <a key={x.id} href={`#perfume-${x.id}`} aria-current={x.id === id || undefined} aria-label={x.nome}>
            <img src={`${import.meta.env.BASE_URL}campanha/${x.id}-p.webp`} alt="" width={120} height={150} loading="lazy" />
          </a>
        ))}
      </nav>
    </Dialogo>
  );
}
