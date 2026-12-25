"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { Elo } from "@/components/ui/Elo";
import { Emblema } from "./Emblema";
import type { Competicao } from "./tipos";

const TODAS = "Todas";

export function ListaDeCompeticoes({ competicoes }: { competicoes: Competicao[] }) {
  const [filtro, setFiltro] = useState(TODAS);
  const opcoes = [TODAS, "Nacionais", "Internacionais", ...new Set(competicoes.map((c) => c.modalidade))];
  const lista = competicoes.filter(
    (c) =>
      filtro === TODAS ||
      c.modalidade === filtro ||
      (filtro === "Nacionais" && c.abrangencia === "Nacional") ||
      (filtro === "Internacionais" && c.abrangencia === "Internacional"),
  );
  return (
    <div className="conteiner py-8 sm:py-10">
      <Abas rotulo="Filtrar competições" opcoes={opcoes} valor={filtro} aoMudar={setFiltro} />
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {lista.map((c) => (
          <li key={c.id}>
            <Elo href={`/competicoes/${c.id}`} className="group relative isolate flex min-h-[21rem] items-end overflow-hidden bg-grafite">
              <Image src={c.imagem} alt={c.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 ease-suave group-hover:scale-105" />
              <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/45 to-preto/25" />
              <span className="absolute left-5 top-5 flex h-16 w-32 items-start sm:left-6 sm:top-6">
                <Emblema id={c.id} className="max-h-full w-auto max-w-full" />
              </span>
              <span className="block p-5 sm:p-6">
                <span className="tarja">{c.modalidade}</span>
                <span className="inclinado mt-3 block font-impacto text-[2.1rem] uppercase leading-[1.13]">{c.nome}</span>
                <span className="mt-2 block text-[0.9375rem] text-branco/85">{c.resumo}</span>
              </span>
            </Elo>
          </li>
        ))}
      </ul>
    </div>
  );
}
