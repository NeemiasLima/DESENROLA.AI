"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { dataCurta } from "@/lib/tempo";
import type { Competicao } from "./tipos";

export function Competicoes({ competicoes }: { competicoes: Competicao[] }) {
  const [nome, setNome] = useState(competicoes[0].nome);
  const atual = competicoes.find((c) => c.nome === nome) ?? competicoes[0];
  const { tabela } = atual;

  return (
    <section id="competicoes" aria-labelledby="titulo-competicoes" className="secao conteiner">
      <h2 id="titulo-competicoes" className="titulo-secao">Classificação</h2>
      <Abas rotulo="Escolher competição" opcoes={competicoes.map((c) => c.nome)} valor={atual.nome} aoMudar={setNome} className="mt-4" />
      <div className="mt-6 grid gap-x-12 gap-y-7 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative aspect-[16/10] overflow-hidden bg-grafite lg:aspect-auto lg:min-h-[30rem]">
          <Image key={atual.id} src={atual.imagem} alt={atual.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-preto to-transparent p-5 pt-24 sm:p-8 sm:pt-32">
            <h3 className="font-impacto text-4xl uppercase leading-[1.15] sm:text-6xl">{atual.nome}</h3>
            <p className="mt-1 text-branco/85">{atual.resumo}</p>
          </div>
        </div>
        <div className="flex flex-col" aria-live="polite">
          <table className="w-full text-left">
            <caption className="rotulo pb-3 text-left text-cinza">{tabela.titulo}</caption>
            <thead className="sr-only">
              <tr>
                <th>Posição</th>
                <th>Nome</th>
                {tabela.unidade && <th>Pontos</th>}
              </tr>
            </thead>
            <tbody>
              {tabela.linhas.map((l, i) => (
                <tr key={l.nome} className="border-t border-branco/15">
                  <td className="numeros w-10 py-4 text-cinza">{i + 1}</td>
                  <td className="manchete py-4 text-2xl sm:text-3xl">{l.nome}</td>
                  {l.valor && (
                    <td className="numeros py-4 text-right font-impacto text-2xl sm:text-3xl">
                      {l.valor}
                      <span className="ml-1.5 font-texto text-sm text-cinza">{tabela.unidade}</span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-auto border-t border-branco/15 pt-4 text-sm text-cinza">
            Atualizada em {dataCurta(tabela.atualizada)}. Fonte:{" "}
            <a href={tabela.fonte.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-branco">
              {tabela.fonte.nome}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
