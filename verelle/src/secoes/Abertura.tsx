import { useEffect, useRef, useState } from "react";
import { Imagem, Recorte } from "../componentes/Imagem";
import { Seta } from "../componentes/Icones";
import { gsap, irPara, reduzido, ScrollTrigger } from "../movimento";
import type { CenaHero, Plano } from "../tres/cenaHero";

const DETALHES = [
  { id: "tampa", a: "Um bloco de", b: "ouro escovado", texto: "A tampa pesa na mão. É a primeira coisa que você toca, e a última." },
  { id: "rotulo", a: "Papel fosco,", b: "letra em foil", texto: "A luz passa pelo rótulo e só o nome responde." },
  { id: "base", a: "O V mora", b: "dentro do vidro", texto: "A base é esculpida em V. O perfume completa o desenho." },
] as const;

function entrada(raiz: HTMLElement) {
  const q = gsap.utils.selector(raiz);
  return gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(q(".hero h1 .l > span"), { yPercent: 118, duration: 1.5, stagger: 0.13 }, 0.35)
    .from(q(".pingo"), { scaleY: 0, autoAlpha: 0, duration: 1.1, ease: "back.out(1.6)" }, 1.25)
    .from(q(".hero-pe > *, .hero-peca"), { autoAlpha: 0, y: 22, duration: 1.1, stagger: 0.09 }, 0.85)
    .from(q(".solto img"), { scale: 0, rotate: -50, duration: 1.7, stagger: 0.1 }, 0.55);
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
        const q = gsap.utils.selector(el);
        const montar = () => {
          const plano = (p: Plano) => ({ ...p, duration: 0.9, ease: "power2.inOut" });
          const entra = { autoAlpha: 0, y: 40 }, fica = { autoAlpha: 1, y: 0, duration: 0.3 }, sai = { autoAlpha: 0, y: -40, duration: 0.25 };
          return gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.9 } })
            .set(c.plano, { ...P.abertura }, 0)
            .to(q(".hero-texto"), { autoAlpha: 0, y: -70, duration: 0.42, ease: "power2.in" }, 0.05)
            // os objetos soltos passam pela câmera em profundidades diferentes
            .to(q(".s-flor"), { y: "-75vh", x: "-14vw", scale: 1.7, rotate: 38, duration: 0.95, ease: "power1.in" }, 0.02)
            .to(q(".s-petala-a"), { y: "-60vh", x: "16vw", scale: 2.1, rotate: 140, duration: 0.85, ease: "power1.in" }, 0)
            .to(q(".s-petala-b"), { y: "-110vh", x: "-22vw", scale: 2.8, rotate: -120, duration: 0.8, ease: "power1.in" }, 0.05)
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
            .to(q(".mergulho i"), { opacity: 1, duration: 0.4, ease: "none" }, 5.15);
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
        // flores e pétalas respondem ao mouse, cada uma a uma distância
        const soltos = (q(".solto") as HTMLElement[]).map((s) => ({ k: Number(s.dataset.k), x: gsap.quickTo(s.firstElementChild, "x", { duration: 1.1, ease: "power3" }), y: gsap.quickTo(s.firstElementChild, "y", { duration: 1.1, ease: "power3" }) }));
        const mover = (ev: PointerEvent) => {
          if (ev.pointerType !== "mouse") return;
          const x = (ev.clientX / innerWidth) * 2 - 1, y = (ev.clientY / innerHeight) * 2 - 1;
          c.apontar(x, y);
          soltos.forEach((s) => { s.x(-x * s.k); s.y(-y * s.k); });
        };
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

  // sem 3D a seção encurta: tudo o que vem depois muda de posição
  useEffect(() => { if (modo !== "carregando") ScrollTrigger.refresh(); }, [modo]);

  useEffect(() => {
    if (!aberta || reduzido()) return;
    const t = entrada(raiz.current!);
    return () => { t.revert(); };
  }, [aberta]);

  return (
    <section ref={raiz} id="topo" className={`abertura modo-${modo}`} data-lugar="topo" data-tom="escuro" aria-label="Abertura">
      <div className="hero">
        {modo === "imagem" && <><Imagem nome="jardim" vertical prioridade largura={1920} altura={1200} alt="" className="hero-imagem" /><Recorte nome="or-memoire" prioridade alt="Frasco Or Mémoire, de líquido dourado, entre peônias" className="hero-recorte" /></>}
        <canvas ref={tela} className="hero-tela" role="img" aria-label="Frasco Or Mémoire em 3D, inclinado, flutuando entre peônias gigantes" />
        <div className="solto s-flor" data-k="26"><span><Recorte nome="flor" largura={760} altura={700} prioridade /></span></div>
        <div className="solto s-petala-a" data-k="44"><span><Recorte nome="petala" largura={420} altura={420} prioridade /></span></div>
        <div className="solto s-petala-b" data-k="70"><span><Recorte nome="petala" largura={420} altura={420} prioridade /></span></div>
        <div className="hero-texto">
          <h1>
            <span className="l"><span>Existem fragrâncias.</span></span>{" "}
            <span className="l it"><span>Que se tornam</span></span>{" "}
            <span className="l it l-pingo"><span>memórias.</span><Recorte nome="gota" className="pingo" largura={360} altura={420} prioridade /></span>
          </h1>
          <div className="hero-pe">
            <button className="botao" onClick={() => irPara("homme")}>EXPLORAR VÉRÉLLE</button>
            <p>A essência de ser inesquecível.</p>
          </div>
          <a className="hero-peca" href="#perfume-or-memoire"><span>Intense</span><b>Or Mémoire</b><em>Descobrir <Seta /></em></a>
        </div>
        {DETALHES.map((d) => (
          <div key={d.id} className={`detalhe d-${d.id}`}><h2>{d.a} <i>{d.b}</i></h2><p>{d.texto}</p></div>
        ))}
        <div className="mergulho" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
