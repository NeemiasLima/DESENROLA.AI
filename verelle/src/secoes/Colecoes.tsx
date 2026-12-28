import { useEffect, useRef, type CSSProperties } from "react";
import { CartaoPerfume } from "../componentes/CartaoPerfume";
import { Fitas } from "../componentes/Fitas";
import { Imagem } from "../componentes/Imagem";
import { colecoes, perfumes, type Colecao, type ColecaoId } from "../dados/catalogo";
import { gsap, reduzido, SplitText } from "../movimento";

type Caixa = [number, number, number, number]; // esquerda, topo, direita, base em frações
/** Onde o frasco está dentro de cada foto (deitada e em pé). */
const FRASCOS: Record<ColecaoId, { h: Caixa; v: Caixa }> = {
  homme: { h: [0.735, 0.05, 0.99, 0.93], v: [0.32, 0.17, 0.68, 0.69] },
  femme: { h: [0.08, 0.10, 0.46, 0.90], v: [0.24, 0.19, 0.74, 0.70] },
  essence: { h: [0.575, 0.10, 0.86, 0.90], v: [0.30, 0.18, 0.70, 0.66] },
  intense: { h: [0.10, 0.08, 0.45, 0.90], v: [0.26, 0.17, 0.74, 0.68] },
};

/**
 * Escala e desloca a foto para o frasco inteiro caber no quadro, com respiro em cima,
 * sem nunca deixar borda vazia.
 */
function enquadrar(img: HTMLImageElement, f: Caixa, q: Caixa) {
  const caixa = img.closest<HTMLElement>(".cap-foto")!;
  const W = caixa.offsetWidth, H = caixa.offsetHeight, w = img.offsetWidth, h = img.offsetHeight;
  const Q = { x: q[0] * W, y: q[1] * H, w: (q[2] - q[0]) * W, h: (q[3] - q[1]) * H };
  const s = Math.max(Q.w / w, Q.h / h, Math.min((Q.h * 0.90) / ((f[3] - f[1]) * h), (Q.w * 0.92) / ((f[2] - f[0]) * w)));
  const preso = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  // canto da foto já escalada: frasco no centro do quadro, com respiro sobre a tampa
  const cx = preso(Q.x + Q.w / 2 - ((f[0] + f[2]) / 2) * w * s, Q.x + Q.w - w * s, Q.x);
  const cy = preso(Q.y + Q.h * 0.055 - f[1] * h * s, Q.y + Q.h - h * s, Q.y);
  return { s, x: cx - W / 2 + (w * s) / 2, y: cy - H / 2 + (h * s) / 2 };
}

/**
 * Um capítulo por coleção. A campanha entra de ponta a ponta e, com a rolagem,
 * recolhe até virar um quadro ao lado do nome: sobra o campo de cor da coleção.
 */
function Capitulo({ c }: { c: Colecao }) {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      const montar = (alvo: string, deitado: boolean) => {
        const nome = SplitText.create(".cap-texto h3", { type: "lines,chars", mask: "lines", linesClass: "linha-nome" });
        const img = raiz.current!.querySelector<HTMLImageElement>(".cap-foto img")!;
        const pousa = () => enquadrar(img, FRASCOS[c.id][deitado ? "h" : "v"], deitado ? [0.46, 0.15, 0.96, 0.91] : [0.05, 0.105, 0.95, 0.55]);
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".cap-palco", start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true,
          // com a foto em tela cheia o cabeçalho precisa ser claro, mesmo nos capítulos de cor clara
          onUpdate: (s) => { raiz.current!.dataset.tom = s.progress > 0.02 && s.progress < 0.62 ? "escuro" : c.tom; } } })
          .fromTo(".cap-foto", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: alvo, duration: 1, ease: "power2.inOut" }, 0.12)
          .fromTo(".cap-foto img", { scale: 1.06, x: 0, y: 0 }, { scale: () => pousa().s, x: () => pousa().x, y: () => pousa().y, duration: 1, ease: "power2.inOut" }, 0.12)
          .from(nome.chars, { yPercent: 108, stagger: 0.035, duration: 0.42, ease: "power3.out" }, 0.62)
          .from(".cap-texto > :not(h3)", { autoAlpha: 0, y: 34, stagger: 0.07, duration: 0.35, ease: "power2.out" }, 0.8)
          .to({}, { duration: 0.25 });
        return () => nome.revert();
      };
      mm.add("(min-aspect-ratio: 1/1)", () => montar("inset(15% 4% 9% 46% round 20px)", true));
      mm.add("(max-aspect-ratio: 1/1)", () => montar("inset(10.5% 5% 45% 5% round 18px)", false));
      gsap.from(".cartao", { y: 90, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".cap-fila", start: "top 82%" } });
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={raiz} id={c.id} className={`capitulo ${c.tom}`} data-lugar={c.id} data-tom={c.tom} style={{ "--cor": c.cor, "--fita": c.fita } as CSSProperties} aria-labelledby={`t-${c.id}`}>
      {c.tom === "claro" && <Fitas cor={c.fita} />}
      <div className="cap-palco">
        <div className="cap-quadro">
          <div className="cap-foto"><Imagem nome={c.id} vertical alt={c.alt} largura={1920} altura={1200} /></div>
          <div className="cap-texto">
            <h3 id={`t-${c.id}`}>{c.nome}</h3>
            <p>{c.descricao}</p>
            <ul className="acorde" aria-label="Notas olfativas">{c.notas.map((n) => <li key={n}>{n}</li>)}</ul>
            <a className="botao" href={`#colecao-${c.id}`}>Conhecer {c.nome}</a>
          </div>
        </div>
      </div>
      <div className="cap-fila">{perfumes.filter((p) => p.colecao === c.id).map((p) => <CartaoPerfume key={p.id} p={p} />)}</div>
    </section>
  );
}

export function Colecoes() {
  return (
    <div id="colecoes">
      <h2 className="so-leitor">Coleções exclusivas</h2>
      {colecoes.map((c) => <Capitulo key={c.id} c={c} />)}
    </div>
  );
}
