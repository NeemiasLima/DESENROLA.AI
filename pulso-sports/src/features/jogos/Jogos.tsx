"use client";

import { useState } from "react";
import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Partida } from "./Partida";
import type { Jogo } from "./tipos";

const TODOS = "Todos";
const DIAS_NA_FAIXA = 7;

export function Jogos({ jogos }: { jogos: Jogo[] }) {
  const agora = useAgora();
  const hoje = agora === null ? null : emBrasilia(agora).dia;
  const [competicao, setCompeticao] = useState(TODOS);
  const [diaEscolhido, setDiaEscolhido] = useState<number | null>(null);

  // Só entram na faixa os dias que têm jogo.
  const porDia = new Map<number, Jogo[]>();
  for (const j of jogos) {
    const dia = emBrasilia(j.inicio).dia;
    if (hoje === null || dia >= hoje) porDia.set(dia, [...(porDia.get(dia) ?? []), j]);
  }
  const dias = [...porDia.keys()].slice(0, DIAS_NA_FAIXA);
  const dia = diaEscolhido !== null && dias.includes(diaEscolhido) ? diaEscolhido : dias[0];
  const doDia = porDia.get(dia) ?? [];
  const competicoes = [TODOS, ...new Set(doDia.map((j) => j.competicao))];
  const filtro = competicoes.includes(competicao) ? competicao : TODOS;
  const lista = doDia.filter((j) => filtro === TODOS || j.competicao === filtro);

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className="claro bg-branco text-preto">
      <div className="secao conteiner">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="titulo-jogos" className="titulo-secao">Jogos</h2>
          <p className="pb-2 text-sm text-cinza-escuro">Horários de Brasília</p>
        </div>

        <div role="group" aria-label="Escolher o dia" className="rolagem-x mt-6 flex rounded-xl bg-[#ececec] sm:rounded-2xl">
          {dias.map((d) => {
            const rotulo = rotuloDoDia(d, hoje ?? -1);
            const total = porDia.get(d)?.length ?? 0;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={d === dia}
                onClick={() => setDiaEscolhido(d)}
                className="group min-w-[5.4rem] flex-1 rounded-xl px-2 py-3 text-center transition-colors hover:bg-[#dcdcdc] focus-visible:-outline-offset-2 aria-pressed:bg-preto aria-pressed:text-branco sm:rounded-2xl"
              >
                <span className="block font-interface text-[0.6875rem] font-bold uppercase tracking-wide">{rotulo.nome}</span>
                <span className="numeros block font-interface text-2xl font-extrabold leading-tight">{rotulo.numero}</span>
                <span className="block text-xs text-cinza-escuro group-aria-pressed:text-cinza">
                  {total === 1 ? "1 jogo" : `${total} jogos`}
                </span>
                <span className="sr-only">{rotulo.completo}</span>
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Filtrar por competição" className="rolagem-x -mx-5 mt-4 flex gap-2 px-5 sm:mx-0 sm:px-0">
          {competicoes.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === filtro}
              onClick={() => setCompeticao(c)}
              className="rotulo min-h-11 shrink-0 whitespace-nowrap rounded-full border border-preto/15 px-5 text-sm transition-colors hover:border-preto focus-visible:-outline-offset-2 aria-pressed:border-preto aria-pressed:bg-preto aria-pressed:text-branco"
            >
              {c}
            </button>
          ))}
        </div>

        <ul className="mt-4 grid gap-2.5">
          {lista.map((j) => (
            <Partida key={j.id} jogo={j} agora={agora} />
          ))}
        </ul>
        <p className="mt-5 text-sm text-cinza-escuro">
          Tabela da Premier League: openfootball. Horários e canais podem mudar; confira com a emissora. Escudos são
          marcas dos clubes.
        </p>
      </div>
    </section>
  );
}
