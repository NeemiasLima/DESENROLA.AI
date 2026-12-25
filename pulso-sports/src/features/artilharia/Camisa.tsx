import { Escudo } from "@/features/jogos/Escudo";
import type { Time } from "@/features/jogos/tipos";

/** Camisa do time, no lugar de quem ainda não tem foto de uso livre. */
export function Camisa({ time, className = "" }: { time?: Time; className?: string }) {
  return (
    <span aria-hidden className={`relative block aspect-square ${className}`}>
      <svg viewBox="0 0 100 100" className="size-full">
        <path d="M34 8 8 20 2 46l18 4v46h60V50l18-4-6-26L66 8c-3 8-9 12-16 12S37 16 34 8Z" fill={time?.cor ?? "#3a3a3a"} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M34 8c3 8 9 12 16 12S63 16 66 8" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3" />
      </svg>
      {time?.escudo && <Escudo time={time} className="absolute! left-[33%] top-[38%] size-[34%]" />}
    </span>
  );
}
