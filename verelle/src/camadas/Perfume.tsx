import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BotaoSacola } from "../componentes/Cabecalho";
import { Dialogo } from "../componentes/Dialogo";
import { Brilho, Coracao, Seta, Xis } from "../componentes/Icones";
import { Imagem, Recorte } from "../componentes/Imagem";
import { Quantidade } from "../componentes/Quantidade";
import { colecao, familia, parcela, perfumes, reais, type PerfumeId, type Volume } from "../dados/catalogo";
import { favoritar, useFavoritos } from "../estado/favoritos";
import { fecharCamada } from "../estado/rota";
import { sacola } from "../estado/sacola";
import { gsap, reduzido, revelar } from "../movimento";
import { sopro } from "../som";
import type { CenaPalco } from "../tres/cenaPalco";

/** Página do perfume: a tela inteira assume a cor dele. */
export function Perfume({ id }: { id: PerfumeId }) {
  const i = perfumes.findIndex((x) => x.id === id), p = perfumes[i];
  const [volume, setVolume] = useState<Volume>(100);
  const [qtd, setQtd] = useState(1);
  const [vista, setVista] = useState<"3d" | "foto">("3d");
  const [tem3d, setTem3d] = useState(true);
  const favorito = useFavoritos().includes(id);
  const raiz = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const cena = useRef<CenaPalco | null>(null);
  const idAtual = useRef(id);
  const primeira = useRef(true);
  idAtual.current = id;
  const preco = p.precos[volume] * qtd;

  useEffect(() => {
    let vivo = true, ro: ResizeObserver | null = null;
    Promise.all([import("../tres/cenaPalco"), import("../tres/estudio"), document.fonts.load('italic 500 80px "Playfair Display Variable"')]).then(async ([m, e]) => {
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
    sopro(0.6);
    const el = raiz.current!;
    const marca = el.querySelector<HTMLElement>(".regua [aria-current]"), fila = marca?.parentElement;
    if (marca && fila) fila.scrollTo({ left: marca.offsetLeft - (fila.clientWidth - marca.offsetWidth) / 2, behavior: primeira.current || reduzido() ? "auto" : "smooth" });
    el.closest("dialog")!.scrollTop = 0;
    const falhou = () => setTem3d(false);
    if (reduzido()) { if (!primeira.current) cena.current?.mostrar(id).catch(falhou); primeira.current = false; return; }
    const trocou = !primeira.current;
    primeira.current = false;
    const ctx = gsap.context(() => {
      if (trocou) {
        // varredura inclinada em dois tons, na cor do próximo; a troca acontece por trás dela
        gsap.timeline()
          .set(".varre", { xPercent: -130, autoAlpha: 1 })
          .to(".varre", { xPercent: 0, duration: 0.62, stagger: 0.09, ease: "power3.in" })
          .add(() => { cena.current?.mostrar(id).catch(falhou); })
          .to(".varre", { xPercent: 130, duration: 0.8, stagger: { each: 0.09, from: "end" }, ease: "power3.out" }, "+=0.06")
          .set(".varre", { autoAlpha: 0 });
      }
      const d = trocou ? 0.85 : 0.3;
      revelar(el.querySelector(".perfume-texto h1")!, { delay: d });
      gsap.from(".perfume-texto > :not(h1), .migalhas", { autoAlpha: 0, y: 24, stagger: 0.055, duration: 0.95, delay: d + 0.15 });
      gsap.from(".nota i", { scaleX: 0, duration: 1.3, stagger: 0.14, delay: d + 0.6, ease: "expo.out" });
    }, raiz);
    return () => ctx.revert();
  }, [id]);

  const vizinho = (d: number) => `#perfume-${perfumes[(i + d + perfumes.length) % perfumes.length].id}`;

  return (
    <Dialogo rotulo={p.nome} className="camada perfume" aoFechar={fecharCamada}>
      <div ref={raiz} className="perfume-raiz" style={{ "--a": p.palco[0], "--b": p.palco[1] } as CSSProperties}>
        <div className="perfume-visual">
          <canvas ref={tela} hidden={vista === "foto" || !tem3d} tabIndex={0} role="img" aria-label={`${p.nome} em 3D. Arraste ou use as setas para girar.`} />
          {vista === "foto" && <Imagem key={p.id} nome={p.id} alt={p.alt} largura={960} altura={1200} sizes="60vw" prioridade className="perfume-foto" />}
          {!tem3d && vista !== "foto" && <Recorte key={p.id} nome={p.id} alt={p.alt} prioridade className="perfume-recorte" />}
          <div className="orbita" aria-hidden="true"><Brilho /></div>
          <div className="bruma" aria-hidden="true" />
        </div>
        <i className="varre v1" aria-hidden="true" /><i className="varre v2" aria-hidden="true" />

        <div className="perfume-barra">
          <nav className="migalhas" aria-label="Você está em"><a href="#" onClick={(e) => { e.preventDefault(); fecharCamada(); }}>Início</a><span>/</span><a href={`#colecao-${p.colecao}`}>{colecao(p.colecao).nome}</a><span>/</span><span aria-current="page">{p.nome}</span></nav>
          <BotaoSacola />
          <button className="redondo" onClick={fecharCamada} aria-label="Fechar"><Xis /></button>
        </div>

        <div className="perfume-texto" key={p.id}>
          <h1>{p.nome}</h1>
          <p className="preco" aria-live="polite"><b>{reais(preco)}</b> ou 6x de {parcela(preco)} sem juros</p>
          <p className="perfume-resumo">{p.resumo}</p>
          <dl className="notas-vidro">
            {([["Saída", p.saida, 0.36], ["Corpo", p.corpo, 0.68], ["Fundo", p.fundo, 1]] as const).map(([t, n, k]) => (
              <div className="nota" key={t}><dt>{t}</dt><dd>{n.join(", ")}</dd><i style={{ width: `${k * 100}%` }} aria-hidden="true" /></div>
            ))}
          </dl>
          <fieldset className="volumes">
            <legend>Volume</legend>
            {([50, 100] as const).map((v) => <label key={v}><input type="radio" name="volume" checked={volume === v} onChange={() => setVolume(v)} /><span>{v} ml</span></label>)}
          </fieldset>
          <div className="compra">
            <Quantidade valor={qtd} mudar={(n) => setQtd(Math.max(1, n))} nome={p.nome} />
            <button className="botao" onClick={() => sacola.adicionar(p.id, volume, qtd)}>Adicionar à sacola</button>
            <button className="redondo" onClick={() => favoritar(p.id)} aria-pressed={favorito} aria-label={favorito ? "Tirar dos favoritos" : "Guardar nos favoritos"}><Coracao cheio={favorito} /></button>
          </div>
          <p className="perfume-extra">Família {familia(p.familia).nome.toLowerCase()}. Embrulho para presente sem custo. Preço demonstrativo.</p>
        </div>

        {tem3d && (
          <div className="vistas" role="group" aria-label="Visualização">
            <button aria-pressed={vista === "3d"} onClick={() => setVista("3d")}>Girar em 3D</button>
            <button aria-pressed={vista === "foto"} onClick={() => setVista("foto")}>Ver campanha</button>
          </div>
        )}
        <nav className="regua" aria-label="Todos os perfumes">
          <a className="redondo" href={vizinho(-1)} aria-label="Perfume anterior"><Seta volta /></a>
          <div>
            {perfumes.map((x) => <a key={x.id} href={`#perfume-${x.id}`} aria-current={x.id === id || undefined} aria-label={x.nome}><Recorte nome={x.id} /></a>)}
          </div>
          <a className="redondo" href={vizinho(1)} aria-label="Próximo perfume"><Seta /></a>
        </nav>
      </div>
    </Dialogo>
  );
}
