import { useEffect, useRef, useState } from "react";
import { Imagem } from "../componentes/Imagem";
import { gsap, irPara, reduzido, ScrollTrigger } from "../movimento";
import type { CenaHero, Plano } from "../tres/cenaHero";

const DETALHES = [
  { id: "tampa", titulo: "Um bloco de ouro escovado", texto: "A tampa pesa na mão. É a primeira coisa que você toca, e a última." },
  { id: "rotulo", titulo: "Papel fosco, letra em foil", texto: "A luz passa pelo rótulo e só o nome responde." },
  { id: "base", titulo: "O V mora dentro do vidro", texto: "A base é esculpida em V. O perfume completa o desenho." },
] as const;

/** Entrada do título: só roda depois que a cortina do carregamento abre. */
function entrada(raiz: HTMLElement) {
  return gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(raiz.querySelectorAll(".hero h1 .l > span"), { yPercent: 115, duration: 1.7, stagger: 0.12 }, 0.35)
    .from(raiz.querySelectorAll(".hero-pe > *"), { autoAlpha: 0, y: 18, duration: 1.2, stagger: 0.12 }, 1.0);
}

export function Abertura({ aoCarregar, aberta }: { aoCarregar: () => void; aberta: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [modo, setModo] = useState<"carregando" | "3d" | "imagem">("carregando");
  const avisar = useRef(aoCarregar);
  avisar.current = aoCarregar;

  useEffect(() => {
    const el = raiz.current!, canvas = tela.current!;
    let cena: CenaHero | null = null, vivo = true;
    let limpar = () => {};
    const desistir = () => { if (vivo) { setModo("imagem"); avisar.current(); } };

    if (reduzido()) { desistir(); return () => { vivo = false; }; }

    // three.js só é baixado aqui, depois do HTML e das fontes
    Promise.all([import("../tres/cenaHero"), import("../tres/estudio")]).then(async ([m, e]) => {
      if (!vivo) return;
      if (!e.temWebGL()) return desistir();
      const medir = () => [canvas.clientWidth, canvas.clientHeight] as const;
      let [w, h] = medir();
      let P = m.planosPara(w / h);
      cena = new m.CenaHero(canvas, "or-memoire", P.abertura);
      cena.tamanho(w, h);
      await cena.preparar();
      if (!vivo) return cena.descartar();
      const c = cena;

      const ctx = gsap.context(() => {
        const montar = () => {
          const q = (s: string) => el.querySelectorAll(s);
          const plano = (p: Plano) => ({ ...p, duration: 0.9, ease: "power2.inOut" });
          const entra = { autoAlpha: 0, y: 40 }, fica = { autoAlpha: 1, y: 0, duration: 0.3 }, sai = { autoAlpha: 0, y: -40, duration: 0.25 };
          return gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.9 } })
            .set(c.plano, { ...P.abertura }, 0)
            .to(q(".hero-texto"), { autoAlpha: 0, y: -60, duration: 0.45, ease: "power2.in" }, 0.05)
            .to(c.plano, plano(P.tampa), 0.1)
            .fromTo(q(".d-tampa"), entra, fica, 0.75)
            .to(q(".d-tampa"), sai, 1.5)
            .to(c.plano, plano(P.rotulo), 1.5)
            .fromTo(q(".d-rotulo"), entra, fica, 2.15)
            .to(q(".d-rotulo"), sai, 2.9)
            .to(c.plano, plano(P.base), 2.9)
            .fromTo(q(".d-base"), entra, fica, 3.55)
            .to(q(".d-base"), sai, 4.35)
            .to(c.plano, { ...P.mergulho, duration: 0.95, ease: "power2.in" }, 4.3)
            .fromTo(q(".mergulho"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.in" }, 4.85)
            .to(q(".mergulho i"), { opacity: 1, duration: 0.45, ease: "none" }, 5.15);
        };
        let tl = montar();
        const ro = new ResizeObserver(() => {
          const [nw, nh] = medir();
          if (!nw || !nh || (nw === w && nh === h)) return;
          const mudouForma = (nw / nh >= 1) !== (w / h >= 1) || Math.abs(nw - w) > 80;
          [w, h] = [nw, nh];
          c.tamanho(w, h);
          if (mudouForma) {
            P = m.planosPara(w / h);
            const p = tl.scrollTrigger?.progress ?? 0;
            tl.scrollTrigger?.kill(); tl.kill();
            tl = montar(); tl.progress(p);
          }
        });
        ro.observe(canvas);
        const io = new IntersectionObserver(([x]) => c.ligar(x.isIntersecting && !document.hidden));
        io.observe(el);
        const visivel = () => c.ligar(!document.hidden && el.getBoundingClientRect().bottom > 0);
        document.addEventListener("visibilitychange", visivel);
        const mover = (ev: PointerEvent) => { if (ev.pointerType === "mouse") c.apontar(ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1); };
        addEventListener("pointermove", mover, { passive: true });
        return () => { ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", visivel); removeEventListener("pointermove", mover); };
      }, el);
      limpar = () => ctx.revert();
      setModo("3d");
      avisar.current();
      ScrollTrigger.refresh();
    }).catch((err) => { console.error("Hero 3D indisponível:", err); desistir(); });

    return () => { vivo = false; limpar(); cena?.descartar(); };
  }, []);

  useEffect(() => {
    if (!aberta || reduzido()) return;
    const t = entrada(raiz.current!);
    return () => { t.revert(); };
  }, [aberta]);

  return (
    <section ref={raiz} id="topo" className={`abertura modo-${modo}`} aria-label="Abertura">
      <div className="hero">
        {modo === "imagem" && <Imagem nome="abertura" vertical prioridade largura={1920} altura={1200} alt="Frasco Or Mémoire, de vidro espesso e líquido dourado, iluminado por trás" className="hero-imagem" />}
        <canvas ref={tela} className="hero-tela" role="img" aria-label="Frasco Or Mémoire em 3D: vidro espesso, líquido dourado, tampa de metal e rótulo VÉRÉLLE" />
        <div className="hero-texto">
          <h1>
            <span className="h1-a"><span className="l"><span>EXISTEM</span></span> <span className="l"><span>FRAGRÂNCIAS.</span></span></span>{" "}
            <span className="h1-b"><span className="l"><span>QUE SE TORNAM</span></span> <span className="l"><span>MEMÓRIAS.</span></span></span>
          </h1>
          <div className="hero-pe">
            <p>A essência de ser inesquecível.</p>
            <button className="botao" onClick={() => irPara("colecoes")}>EXPLORAR VÉRÉLLE</button>
          </div>
        </div>
        {DETALHES.map((d) => (
          <div key={d.id} className={`detalhe d-${d.id}`}><h2>{d.titulo}</h2><p>{d.texto}</p></div>
        ))}
        <div className="mergulho" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
