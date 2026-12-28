import { useEffect, useRef, useState } from "react";
import { Imagem } from "../componentes/Imagem";
import { familias, perfumes } from "../dados/catalogo";
import { filtrar } from "../estado/rota";
import { gsap, irPara, recorteV, reduzido, revelar } from "../movimento";

export function Descoberta() {
  const raiz = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [antes, setAntes] = useState(0);
  const f = familias[i];

  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => { revelar(raiz.current!.querySelector("h2")!, { scrollTrigger: { trigger: raiz.current, start: "top 60%" } }); }, raiz);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = raiz.current!.querySelector<HTMLElement>(".familia-img.atual");
    if (!el || i === antes) return;
    if (reduzido()) { setAntes(i); return; }
    const v = { p: 0.05 };
    const t = gsap.to(v, {
      p: 1, duration: 1.15, ease: "expo.inOut",
      onUpdate: () => { el.style.clipPath = recorteV(v.p); },
      onComplete: () => { el.style.clipPath = ""; setAntes(i); },
    });
    const s = gsap.fromTo(el.querySelector("img"), { scale: 1.16 }, { scale: 1, duration: 1.9, ease: "expo.out", clearProps: "transform" });
    const x = gsap.from(raiz.current!.querySelectorAll(".familia-info > *"), { autoAlpha: 0, y: 22, stagger: 0.07, duration: 0.9, delay: 0.3 });
    return () => { t.kill(); s.kill(); x.revert(); el.style.clipPath = ""; };
  }, [i]);

  const escolher = (n: number) => { if (n !== i) { setAntes(i); setI(n); } };
  const teclas = (e: React.KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const n = e.key === "Home" ? 0 : e.key === "End" ? familias.length - 1 : d ? (i + d + familias.length) % familias.length : -1;
    if (n < 0) return;
    e.preventDefault();
    escolher(n);
    document.getElementById(`aba-${familias[n].id}`)?.focus();
  };

  return (
    <section ref={raiz} id="descoberta" className="descoberta" data-lugar="descoberta" data-tom="escuro" aria-labelledby="t-descoberta">
      <div className="familia-fundo">
        {familias.map((x, n) => (n === i || n === antes) && (
          <div key={x.id} className={`familia-img${n === i ? " atual" : ""}`}><Imagem nome={x.id} alt={n === i ? x.alt : ""} largura={1440} altura={1080} /></div>
        ))}
      </div>
      <h2 id="t-descoberta">ENCONTRE SUA ESSÊNCIA.</h2>
      <div className="familias" role="tablist" aria-label="Famílias olfativas" aria-orientation="vertical" onKeyDown={teclas}>
        {familias.map((x, n) => (
          <button key={x.id} id={`aba-${x.id}`} role="tab" aria-selected={n === i} aria-controls="painel-familia" tabIndex={n === i ? 0 : -1}
            onClick={() => escolher(n)}>{x.nome}</button>
        ))}
      </div>
      <div className="familia-info" id="painel-familia" role="tabpanel" aria-labelledby={`aba-${f.id}`} key={f.id}>
        <p className="familia-desc">{f.descricao}</p>
        <p>{f.momento}</p>
        <ul className="familia-perfumes">
          {perfumes.filter((p) => p.familia === f.id).map((p) => <li key={p.id}><a href={`#perfume-${p.id}`}>{p.nome}</a></li>)}
        </ul>
        <button className="botao" onClick={() => { filtrar({ familia: f.id, colecao: null, favoritos: false }); irPara("perfumes"); }}>Ver na vitrine</button>
      </div>
    </section>
  );
}
