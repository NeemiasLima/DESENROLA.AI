"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { Elo } from "@/components/ui/Elo";
import { Tabela } from "./Tabela";
import type { Competicao } from "./tipos";

export function Competicoes({ competicoes }: { competicoes: Competicao[] }) {
  const comTabela = competicoes.filter((c) => c.tabela);
  const [nome, setNome] = useState(comTabela[0]?.nome ?? "");
  const atual = comTabela.find((c) => c.nome === nome) ?? comTabela[0];
  if (!atual) return null;

  return (
    <section aria-labelledby="titulo-competicoes" className="textura bg-preto">
      <div className="secao conteiner">
        <h2 id="titulo-competicoes" className="titulo-secao">Classificação</h2>
        <Abas rotulo="Escolher competição" opcoes={comTabela.map((c) => c.nome)} valor={atual.nome} aoMudar={setNome} className="mt-4" />
        <div className="mt-6 grid gap-x-12 gap-y-7 lg:grid-cols-[1.15fr_1fr]" aria-live="polite">
          <Elo href={`/competicoes/${atual.id}`} className="group relative isolate flex aspect-[16/10] items-end overflow-hidden bg-grafite lg:aspect-auto lg:min-h-[32rem]">
            <Image key={atual.id} src={atual.imagem} alt={atual.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="-z-10 object-cover transition-transform duration-700 ease-suave group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto to-transparent to-65%" />
            <span className="block p-5 sm:p-8">
              <span className="inclinado block font-impacto text-4xl uppercase leading-[1.15] sm:text-6xl">{atual.nome}</span>
              <span className="mt-1 block text-branco/85">{atual.resumo}</span>
              <span className="mt-3 block font-interface text-sm font-bold underline decoration-amarelo decoration-2 underline-offset-8">Ver a competição</span>
            </span>
          </Elo>
          <Tabela competicao={atual} />
        </div>
      </div>
    </section>
  );
}
