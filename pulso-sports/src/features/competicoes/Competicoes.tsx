"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { Elo } from "@/components/ui/Elo";
import { Emblema } from "./Emblema";
import { Tabela } from "./Tabela";
import type { Competicao } from "./tipos";

export function Competicoes({ competicoes }: { competicoes: Competicao[] }) {
  const comTabela = competicoes.filter((c) => c.tabela);
  const [nome, setNome] = useState(comTabela[0]?.nome ?? "");
  const atual = comTabela.find((c) => c.nome === nome) ?? comTabela[0];
  if (!atual) return null;

  return (
    <section aria-labelledby="titulo-competicoes" className="bg-preto">
      <div className="secao conteiner">
        <h2 id="titulo-competicoes" className="titulo-secao">Classificação</h2>
        <Abas rotulo="Escolher competição" opcoes={comTabela.map((c) => c.nome)} valor={atual.nome} aoMudar={setNome} className="mt-4" />
        <div className="mt-6" aria-live="polite">
          <Elo href={`/competicoes/${atual.id}`} className="group relative isolate mb-7 flex min-h-[15rem] items-end overflow-hidden bg-grafite">
            <Image key={atual.id} src={atual.imagem} alt={atual.alt} fill sizes="(min-width: 1536px) 84rem, 100vw" className="-z-10 object-cover object-[50%_60%] transition-transform duration-700 ease-suave group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-preto via-preto/70 via-60% to-preto/20" />
            <span className="absolute right-4 top-4 flex h-14 w-24 items-start justify-end sm:inset-y-0 sm:left-1/2 sm:right-auto sm:h-full sm:w-64 sm:items-center sm:justify-center">
              <Emblema id={atual.id} className="max-h-full w-auto max-w-full sm:max-h-[68%]" />
            </span>
            <span className="block p-5 sm:p-8">
              <span className="inclinado block font-impacto text-4xl uppercase leading-[1.15] sm:text-6xl">{atual.nome}</span>
              <span className="mt-1 block text-branco/85">{atual.resumo}</span>
              <span className="mt-3 block font-interface text-sm font-bold underline decoration-amarelo decoration-2 underline-offset-8">Jogos, artilharia e notícias</span>
            </span>
          </Elo>
          <Tabela competicao={atual} resumida />
          <Elo href={`/competicoes/${atual.id}`} className="botao botao-escuro mt-6 xl:hidden">Tabela completa</Elo>
        </div>
      </div>
    </section>
  );
}
