import { useEffect, useRef } from "react";
import { gsap } from "../movimento";

/** Disco "ver" que acompanha o mouse sobre os cartões. Só existe com ponteiro fino. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    let dentro = false;
    const mover = (e: PointerEvent) => {
      const alvo = !!(e.target as Element).closest?.("[data-ver]") && !(e.target as Element).closest?.("button, .ver-pilula");
      if (alvo && !dentro) gsap.set(el, { x: e.clientX, y: e.clientY });
      if (alvo !== dentro) { dentro = alvo; el.classList.toggle("visivel", alvo); }
      x(e.clientX); y(e.clientY);
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => removeEventListener("pointermove", mover);
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true"><span>ver</span></div>;
}
