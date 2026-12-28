import { useEffect, useRef, useState, type ReactNode } from "react";
import { Seta } from "./Icones";

/** Fileira que corre de lado: rolagem nativa, setas e arraste com o mouse. */
export function Trilho({ children, rotulo, chave }: { children: ReactNode; rotulo: string; chave?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fim, setFim] = useState({ a: true, b: false });

  useEffect(() => {
    const el = ref.current!;
    const ver = () => setFim({ a: el.scrollLeft < 8, b: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
    el.scrollLeft = 0;
    ver();
    el.addEventListener("scroll", ver, { passive: true });
    const ro = new ResizeObserver(ver);
    ro.observe(el);

    let x = 0, s = 0, preso = false, andou = false;
    const baixo = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; preso = true; andou = false; x = e.clientX; s = el.scrollLeft; };
    const move = (e: PointerEvent) => {
      if (!preso) return;
      const d = e.clientX - x;
      if (Math.abs(d) > 5 && !andou) { andou = true; el.classList.add("arrastando"); }
      if (andou) el.scrollLeft = s - d;
    };
    const cima = () => { preso = false; el.classList.remove("arrastando"); };
    // arrastar não pode virar clique no cartão
    const clique = (e: MouseEvent) => { if (andou) { e.preventDefault(); e.stopPropagation(); andou = false; } };
    el.addEventListener("pointerdown", baixo);
    addEventListener("pointermove", move);
    addEventListener("pointerup", cima);
    el.addEventListener("click", clique, true);
    return () => {
      ro.disconnect(); el.removeEventListener("scroll", ver); el.removeEventListener("pointerdown", baixo);
      removeEventListener("pointermove", move); removeEventListener("pointerup", cima); el.removeEventListener("click", clique, true);
    };
  }, [chave]);

  const passo = (d: number) => {
    const el = ref.current!, c = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: d * ((c?.offsetWidth ?? 300) + 16), behavior: "smooth" });
  };
  return (
    <div className="trilho-caixa">
      <div className="trilho" ref={ref} role="group" aria-label={rotulo}>{children}</div>
      {!(fim.a && fim.b) && (
        <div className="setas">
          <button onClick={() => passo(-1)} disabled={fim.a} aria-label="Anteriores"><Seta volta /></button>
          <button onClick={() => passo(1)} disabled={fim.b} aria-label="Próximos"><Seta /></button>
        </div>
      )}
    </div>
  );
}
