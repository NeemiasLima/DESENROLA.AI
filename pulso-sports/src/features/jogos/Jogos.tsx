"use client";

import { useState } from "react";
import { Elo } from "@/components/ui/Elo";
import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Partida } from "./Partida";
import { situacaoDe } from "./regras";
import type { Jogo } from "./tipos";

const TODOS = "Todos";
const DIAS_NA_FAIXA = 7;

/** Filtros em pílula, com o ativo em preto. */
function Pilulas({ rotulo, opcoes, valor, aoMudar }: { rotulo: string; opcoes: string[]; valor: string; aoMudar: (v: string) => void }) {
  return (
    <div role="group" aria-label={rotulo} className="rolagem-x -mx-5 flex gap-2 px-5 sm:mx-0 sm:px-0">
      {opcoes.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === valor}
          onClick={() => aoMudar(o)}
          className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-preto/15 px-5 font-interface text-sm font-bold transition-colors hover:border-preto focus-visible:-outline-offset-2 aria-pressed:border-preto aria-pressed:bg-preto aria-pressed:text-branco"
        >
          {o}
        </button>
      ))}
    </div>
  );
}

const porDiaDe = (jogos: Jogo[]) => {
  const mapa = new Map<number, Jogo[]>();
  for (const j of jogos) {
    const dia = emBrasilia(j.inicio).dia;
    mapa.set(dia, [...(mapa.get(dia) ?? []), j]);
  }
  return mapa;
};

/** `completa` acrescenta resultados e o filtro por modalidade. */
export function Jogos({ jogos, completa = false }: { jogos: Jogo[]; completa?: boolean }) {
  const agora = useAgora();
  const hoje = agora === null ? null : emBrasilia(agora).dia;
  const [vista, setVista] = useState<"proximos" | "resultados">("proximos");
  const [modalidade, setModalidade] = useState(TODOS);
  const [competicao, setCompeticao] = useState(TODOS);
  const [diaEscolhido, setDiaEscolhido] = useState<number | null>(null);

  const daModalidade = jogos.filter((j) => modalidade === TODOS || j.modalidade === modalidade);
  const daVista = daModalidade.filter((j) => {
    if (vista === "resultados") return Boolean(j.placar) || (agora !== null && situacaoDe(j, agora) === "encerrado");
    return !j.placar && (hoje === null || emBrasilia(j.inicio).dia >= hoje);
  });

  const porDia = porDiaDe(daVista);
  const dias = vista === "proximos" ? [...porDia.keys()].slice(0, completa ? 14 : DIAS_NA_FAIXA) : [...porDia.keys()].reverse();
  const dia = diaEscolhido !== null && dias.includes(diaEscolhido) ? diaEscolhido : dias[0];
  const doDia = vista === "proximos" ? (porDia.get(dia) ?? []) : daVista;
  const competicoes = [TODOS, ...new Set(doDia.map((j) => j.competicao))];
  const filtro = competicoes.includes(competicao) ? competicao : TODOS;
  const doFiltro = (lista: Jogo[]) => lista.filter((j) => filtro === TODOS || j.competicao === filtro);

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className={`claro bg-branco text-preto ${completa ? "" : "emenda"}`}>
      <div className={completa ? "conteiner py-8 sm:py-10" : "secao conteiner"}>
        {completa ? (
          <>
            <h2 id="titulo-jogos" className="sr-only">Lista de jogos</h2>
            <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div role="group" aria-label="Escolher a lista" className="flex">
                {(["proximos", "resultados"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={vista === v}
                    onClick={() => setVista(v)}
                    className="min-h-12 border-b-4 border-preto/15 px-5 font-interface text-sm font-extrabold uppercase text-cinza-escuro aria-pressed:border-preto aria-pressed:text-preto"
                  >
                    {v === "proximos" ? "Próximos jogos" : "Resultados"}
                  </button>
                ))}
              </div>
              <Pilulas rotulo="Filtrar por modalidade" opcoes={[TODOS, ...new Set(jogos.map((j) => j.modalidade))]} valor={modalidade} aoMudar={setModalidade} />
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="titulo-jogos" className="titulo-secao">Jogos</h2>
            <Elo href="/jogos" className="botao botao-preto mb-2">Jogos e resultados</Elo>
          </div>
        )}

        {vista === "proximos" && dias.length > 0 && (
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
        )}

        {competicoes.length > 2 && (
          <div className="mt-4">
            <Pilulas rotulo="Filtrar por competição" opcoes={competicoes} valor={filtro} aoMudar={setCompeticao} />
          </div>
        )}

        {vista === "proximos" ? (
          <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-9">
            {doFiltro(doDia).map((j) => (
              <Partida key={j.id} jogo={j} agora={agora} />
            ))}
          </ul>
        ) : (
          dias.map((d) => {
            const lista = doFiltro(porDia.get(d) ?? []);
            return (
              lista.length > 0 && (
                <div key={d} className="mt-8">
                  <h3 className="inclinado font-impacto text-2xl uppercase">{rotuloDoDia(d, hoje ?? -1).completo}</h3>
                  <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-9">
                    {lista.map((j) => (
                      <Partida key={j.id} jogo={j} agora={agora} />
                    ))}
                  </ul>
                </div>
              )
            );
          })
        )}
        {daVista.length === 0 && (
          <p className="py-16 font-impacto text-3xl uppercase">
            {vista === "proximos" ? "Nenhum jogo marcado com esse filtro" : "Nenhum resultado com esse filtro"}
          </p>
        )}
        <p className="mt-5 text-sm text-cinza-escuro">
          Horários de Brasília. Horários e canais podem mudar; confira com a emissora. Tabela da Premier League: openfootball.
          Escudos são marcas dos clubes e das ligas.
        </p>
      </div>
    </section>
  );
}
