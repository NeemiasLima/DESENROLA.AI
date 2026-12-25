"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import type { Profissional } from "./tipos";

const TODOS = "Todos";

export function ListaDaEquipe({ equipe }: { equipe: Profissional[] }) {
  const [area, setArea] = useState(TODOS);
  const areas = [TODOS, ...new Set(equipe.map((p) => p.area))];
  return (
    <div className="conteiner py-8 sm:py-10">
      <Abas rotulo="Filtrar por área" opcoes={areas} valor={area} aoMudar={setArea} />
      <ul className="mt-6 grid gap-2 lg:grid-cols-2">
        {equipe
          .filter((p) => area === TODOS || p.area === area)
          .map((p) => (
            <li key={p.id} id={p.id} className="group grid scroll-mt-24 bg-preto-2 sm:grid-cols-[15rem_1fr]">
              <div className="relative isolate aspect-[5/4] overflow-hidden bg-grafite sm:aspect-auto sm:min-h-[20rem]">
                <span aria-hidden className="absolute -inset-y-6 left-[30%] -z-10 w-[44%] -skew-x-[10deg] bg-amarelo" />
                <Image src={p.imagem} alt={`Retrato de ${p.nome}`} fill sizes="(min-width: 640px) 15rem, 100vw" className="object-cover object-bottom" />
              </div>
              <div className="p-5 sm:p-7">
                <h2 className="inclinado font-impacto text-[2.1rem] uppercase leading-[1.12]">{p.nome}</h2>
                <p className="mt-1 text-cinza">{p.cargo}</p>
                <p className="mt-4">{p.bio}</p>
                <dl className="mt-5 grid gap-3 border-t border-branco/15 pt-4 text-[0.9375rem]">
                  <div>
                    <dt className="text-sm text-cinza">Especialidade</dt>
                    <dd>{p.especialidade}</dd>
                  </div>
                  {p.programa && (
                    <div>
                      <dt className="text-sm text-cinza">Programa</dt>
                      <dd>{p.programa}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}
