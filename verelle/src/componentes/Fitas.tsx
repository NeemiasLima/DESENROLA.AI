import { useEffect, useRef } from "react";
import { gsap, reduzido } from "../movimento";

/** Fitas de cor que atravessam o fundo do capítulo e se deslocam com a rolagem. */
export function Fitas({ cor }: { cor: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (reduzido()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGPathElement>("path").forEach((p, i) => gsap.fromTo(p, { x: i % 2 ? 190 : -190 }, { x: i % 2 ? -190 : 190, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 1.2 } }));
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <svg ref={ref} className="fitas" viewBox="0 0 1600 1200" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke={cor}>
      <path strokeWidth="88" opacity=".42" d="M-260 250C120 60 420 430 800 300S1360 40 1860 260" />
      <path strokeWidth="60" opacity=".30" d="M-260 640c360 170 620-190 1010-60s700 190 1110-50" />
      <path strokeWidth="116" opacity=".34" d="M-260 1010c420-210 700 120 1090 20s660-160 1030 60" />
    </svg>
  );
}
