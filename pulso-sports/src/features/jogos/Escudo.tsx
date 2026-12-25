import Image from "next/image";
import type { Time } from "./tipos";

/** O azul do Tottenham some no fundo escuro: ali vale a versão branca oficial. */
const EM_BRANCO = new Set(["tottenham-hotspur.webp"]);

export function Escudo({ time, className = "" }: { time: Time; className?: string }) {
  if (!time.escudo) {
    return (
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-branco/15 font-impacto text-lg ${className}`}>
        {time.nome[0]}
      </span>
    );
  }
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <Image
        key={time.escudo}
        src={`/imagens/escudos/${time.escudo}`}
        alt=""
        fill
        unoptimized
        className={`object-contain drop-shadow-[0_1px_2px_rgb(0_0_0/.6)] ${EM_BRANCO.has(time.escudo) ? "brightness-0 invert" : ""}`}
      />
    </span>
  );
}
