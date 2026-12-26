import Image from "next/image";
import type { Time } from "./tipos";

/** O azul do Tottenham some no fundo escuro: ali vale a versão branca oficial. */
const EM_BRANCO = new Set(["tottenham-hotspur.webp"]);
/** Letras escuras que somem no fundo preto: ganham um contorno claro. */
const COM_CONTORNO = new Set(["meia-noite.webp", "volei-praia.webp", "volei-sao-jose.webp", "maringa.webp", "galo-maringa.webp", "goiatuba.webp"]);

export function Escudo({ time, className = "", emFundoClaro = false }: { time: Time; className?: string; emFundoClaro?: boolean }) {
  // Escudo de fora vai como fundo: se não carregar, aparece a inicial, sem ícone quebrado.
  if (time.escudo?.startsWith("https:")) {
    return (
      <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full font-impacto text-lg ${emFundoClaro ? "bg-preto text-branco" : "bg-branco text-preto"} ${className}`}>
        {time.nome[0]}
        <span className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundColor: "inherit", backgroundImage: `url("${time.escudo}")` }} />
      </span>
    );
  }
  if (!time.escudo) {
    return (
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-impacto text-lg ${emFundoClaro ? "bg-preto text-branco" : "bg-branco/15"} ${className}`}>
        {time.nome[0]}
      </span>
    );
  }
  const contorno = COM_CONTORNO.has(time.escudo) ? "[filter:drop-shadow(0_0_1px_white)_drop-shadow(0_0_1px_white)]" : "drop-shadow-[0_1px_2px_rgb(0_0_0/.6)]";
  const sombra = emFundoClaro ? "" : contorno;
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <Image
        key={time.escudo}
        src={time.escudo.startsWith("/") ? time.escudo : `/imagens/escudos/${time.escudo}`}
        alt=""
        fill
        unoptimized
        className={`object-contain ${sombra} ${EM_BRANCO.has(time.escudo) && !emFundoClaro ? "brightness-0 invert" : ""}`}
      />
    </span>
  );
}
