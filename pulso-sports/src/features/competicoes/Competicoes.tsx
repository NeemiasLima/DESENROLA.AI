"use client";

import Image from "next/image";
import { useState } from "react";
import { Filtros } from "@/components/ui/Filtros";
import type { Competicao } from "./tipos";

const OPCOES = ["Todas", "Nacional", "Internacional"] as const;

/** Painéis que se abrem na horizontal no desktop e na vertical no celular. */
export function Competicoes({ competicoes }: { competicoes: Competicao[] }) {
  const [filtro, setFiltro] = useState<(typeof OPCOES)[number]>("Todas");
  const [ativa, setAtiva] = useState(competicoes[0].id);

  const lista = competicoes.filter((c) => filtro === "Todas" || c.abrangencia === filtro);
  const aberta = lista.some((c) => c.id === ativa) ? ativa : lista[0]?.id;

  return (
    <section id="competicoes" aria-labelledby="titulo-competicoes" className="secao conteiner">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <h2 id="titulo-competicoes" className="titulo-secao">
          Os palcos <br className="hidden lg:block" />
          da temporada
        </h2>
        <Filtros rotulo="Filtrar competições" opcoes={OPCOES} valor={filtro} aoMudar={setFiltro} />
      </div>

      <ul className="mt-10 flex flex-col gap-1.5 lg:h-[36rem] lg:flex-row">
        {lista.map((c) => {
          const estaAberta = c.id === aberta;
          return (
            <li
              key={c.id}
              className={`relative min-w-0 overflow-hidden transition-[flex-grow,height] duration-700 ease-suave max-lg:shrink-0 lg:basis-0 ${
                estaAberta ? "h-[27rem] lg:h-full lg:grow-[6]" : "h-[5.5rem] lg:h-full lg:grow"
              }`}
            >
              <Image
                src={c.imagem}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className={`object-cover transition duration-700 ease-suave ${estaAberta ? "" : "scale-105 brightness-60 saturate-50"}`}
              />
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-preto via-preto/30 to-transparent" />
              <button
                type="button"
                aria-expanded={estaAberta}
                onClick={() => setAtiva(c.id)}
                onMouseEnter={() => window.matchMedia("(min-width: 1024px)").matches && setAtiva(c.id)}
                className="absolute inset-0 text-left focus-visible:-outline-offset-4"
              >
                <span
                  className={`absolute font-impacto uppercase leading-none transition-opacity duration-300 ${
                    estaAberta ? "opacity-0" : "opacity-100 delay-200"
                  } bottom-7 left-5 text-[1.75rem] lg:bottom-6 lg:left-1/2 lg:-translate-x-1/2 lg:rotate-180 lg:whitespace-nowrap lg:text-[2rem] lg:[writing-mode:vertical-rl]`}
                >
                  {c.nome}
                </span>
              </button>
              <div
                aria-hidden={!estaAberta}
                className={`pointer-events-none absolute inset-x-0 bottom-0 p-5 transition-opacity duration-500 sm:p-8 lg:w-[44rem] lg:max-w-[60vw] ${
                  estaAberta ? "opacity-100 delay-200" : "opacity-0"
                }`}
              >
                <p className="rotulo text-amarelo">
                  {c.modalidade} · {c.abrangencia}
                </p>
                <p className="mt-2 font-impacto text-[clamp(2.5rem,5vw,4.8rem)] uppercase leading-[1.16]">{c.nome}</p>
                <p className="mt-2 max-w-[44ch] text-branco/85 sm:text-lg">{c.resumo}</p>
                <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                  {c.numeros.map((n) => (
                    <div key={n.rotulo} className="flex items-baseline gap-2">
                      <dt className="order-2 text-sm text-branco/75">{n.rotulo}</dt>
                      <dd className="manchete numeros text-3xl">{n.valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
