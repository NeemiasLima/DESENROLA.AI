import { useId } from "react";
import type { Time } from "./tipos";

const ESCUDO = "M4 4h40v24c0 12-9 19-20 24C13 47 4 40 4 28z";

/** Brasões desenhados para os clubes fictícios da demonstração. */
export function Brasao({ time, className }: { time: Time; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 56" aria-hidden className={`aspect-[48/56] shrink-0 ${className ?? ""}`}>
      <clipPath id={id}>
        <path d={ESCUDO} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M0 0h48v56H0z" fill={time.cor} />
        <g fill="#fff">
          {time.marca === "faixa" && <path d="M-4 38 40-4l12 10L8 50z" />}
          {time.marca === "listras" && <path d="M12 0h6v56h-6zM30 0h6v56h-6z" />}
          {time.marca === "chevron" && <path d="M0 34 24 14l24 20v11L24 25 0 45z" />}
          {time.marca === "metades" && <path d="M24 0h24v56H24z" />}
          {time.marca === "onda" && <path d="M0 26q6-8 12 0t12 0 12 0 12 0v8q-6 8-12 0t-12 0-12 0-12 0z" />}
          {time.marca === "sol" && (
            <path d="m24 10 4 9 10-3-3 10 9 4-9 4 3 10-10-3-4 9-4-9-10 3 3-10-9-4 9-4-3-10 10 3z" />
          )}
        </g>
      </g>
      <path d={ESCUDO} fill="none" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}
