import { useId } from "react";
import type { Camisa as Modelo } from "./tipos";

const CAMISA = "M20 4 6 11 1 27l9 4 3-6v35h34V25l3 6 9-4-5-16-14-7c-2 4-5 6-10 6s-8-2-10-6z";
const REGATA = "M17 4c0 9-2 15-8 19v37h42V23c-6-4-8-10-8-19h-6c0 8-3 12-7 12s-7-4-7-12z";

/** Uniforme do time, desenhado com as cores reais do clube. */
export function Camisa({ camisa, className }: { camisa: Modelo; className?: string }) {
  const id = useId();
  const { tipo, base, detalhe } = camisa;
  const forma = tipo === "regata" ? REGATA : CAMISA;
  return (
    <svg viewBox="0 0 60 64" aria-hidden className={`aspect-[60/64] shrink-0 ${className ?? ""}`}>
      <clipPath id={id}>
        <path d={forma} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M0 0h60v64H0z" fill={base} />
        {tipo === "listras" && <path d="M15 0h6v64h-6zM27 0h6v64h-6zM39 0h6v64h-6z" fill={detalhe} />}
        {tipo === "mangas" && <path d="M0 0h13v34H0zM47 0h13v34H47z" fill={detalhe} />}
        {tipo === "metades" && <path d="M30 0h30v64H30z" fill={detalhe} />}
        {tipo === "transversal" && <path d="M8 6 20 0l36 60H42z" fill={detalhe} />}
        {tipo === "lisa" && <path d="M0 25h13v9H0zM47 25h13v9H47z" fill={detalhe} />}
        {tipo === "regata" && <path d="M0 55h60v3H0zM8 24h3v40H8zM49 24h3v40h-3z" fill={detalhe} />}
        <path d="M20 0c0 7 4 10 10 10S40 7 40 0" fill="none" stroke={detalhe} strokeWidth={tipo === "regata" ? 0 : 3} />
        <path d="M34 12h26v52H40z" fill="#000" opacity=".12" />
      </g>
      <path d={forma} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}
