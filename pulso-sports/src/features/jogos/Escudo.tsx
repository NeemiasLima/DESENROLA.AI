import Image from "next/image";
import type { Time } from "./tipos";

/** O azul do Tottenham some no fundo escuro: ali vale a versão branca oficial. */
const EM_BRANCO = new Set(["tottenham-hotspur.webp"]);

export function Escudo({ time, className = "", emFundoClaro = false }: { time: Time; className?: string; emFundoClaro?: boolean }) {
  if (!time.escudo) {
    return (
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-impacto text-lg ${emFundoClaro ? "bg-preto text-branco" : "bg-branco/15"} ${className}`}>
        {time.nome[0]}
      </span>
    );
  }
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <Image
        key={time.escudo}
        src={time.escudo.startsWith("/") ? time.escudo : `/imagens/escudos/${time.escudo}`}
        alt=""
        fill
        unoptimized
        className={`object-contain ${emFundoClaro ? "" : "drop-shadow-[0_1px_2px_rgb(0_0_0/.6)]"} ${EM_BRANCO.has(time.escudo) && !emFundoClaro ? "brightness-0 invert" : ""}`}
      />
    </span>
  );
}
