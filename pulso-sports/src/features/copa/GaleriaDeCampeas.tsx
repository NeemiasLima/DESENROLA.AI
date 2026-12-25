"use client";

import Image from "next/image";
import { FOTOS } from "@/config/fotos";
import { Bandeira } from "./Bandeira";
import { CRAQUES } from "./historia";

/** O cartão acompanha o ponteiro, como um quadro solto na parede. */
function inclinar(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--px", String((e.clientX - left) / width - 0.5));
  e.currentTarget.style.setProperty("--py", String((e.clientY - top) / height - 0.5));
}

function soltar(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--px");
  e.currentTarget.style.removeProperty("--py");
}

export function GaleriaDeCampeas() {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
      {CRAQUES.map((c) => (
        <li key={c.ano} className="moldura" onPointerMove={inclinar} onPointerLeave={soltar}>
          <figure className="cartao-craque text-branco">
            <Image src={`/imagens/historia/${c.arquivo}.webp`} alt={`${c.nome}${c.quando ? `, em ${c.quando}` : ""}`} fill sizes="(min-width: 1024px) 18rem, 50vw" className={`object-cover ${c.arquivo === "sawa" ? "object-left" : ""}`} />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-preto from-8% via-preto/55 via-38% to-transparent to-64%" />
            <span aria-hidden className="cartao-ano numeros inclinado font-impacto">{c.ano}</span>
            <figcaption className="cartao-texto">
              <Bandeira codigos={[c.codigo]} className="h-5 w-7.5" />
              <span className="manchete mt-2 block text-2xl leading-[1.02] lg:text-[1.65rem]">{c.nome}</span>
              <span className="mt-1.5 block text-sm leading-snug">{c.feito}</span>
              <span className="mt-1.5 block text-xs text-branco/75">
                <span className="sr-only">Título de {c.ano}. </span>
                {c.quando && `Foto de ${c.quando}. `}{FOTOS[c.foto].autor}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
      <li className="grid place-content-center justify-items-center gap-3 bg-preto p-4 text-center text-branco">
        <Image src="/imagens/copa-taca.webp" alt="" width={244} height={900} sizes="4rem" className="h-28 w-auto sm:h-40" />
        <span className="numeros inclinado font-impacto text-4xl text-amarelo sm:text-5xl">2027</span>
        <span className="text-sm font-bold">Este lugar está vago até 25 de julho.</span>
      </li>
    </ul>
  );
}
