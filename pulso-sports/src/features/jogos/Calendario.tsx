"use client";

import { useState } from "react";
import { useAgora } from "@/lib/agora";
import { emBrasilia, mesDoDia, nomeDoMes, rotuloDoDia } from "@/lib/tempo";
import { FaixaDeDias } from "./FaixaDeDias";
import { useJogos } from "./aoVivo";
import type { Pacote } from "./pacote";
import { Partida } from "./Partida";
import { Pilulas } from "./Pilulas";
import { porDiaDe, situacaoDe } from "./regras";
import type { Jogo } from "./tipos";

const TODOS = "Todos";
/** Ordem dos filtros; campeonato fora da lista entra no fim. */
const ORDEM = ["Brasileirão", "Premier League", "LaLiga", "Champions League", "NBA", "Copa Feminina 2027", "Paulista", "Carioca", "Mineiro", "Gaúcho", "Paranaense", "Baiano", "Cearense", "Goiano", "Copinha", "Superliga"];
const lugar = (nome: string) => (ORDEM.indexOf(nome) + ORDEM.length + 1) % (ORDEM.length + 1);
type Vista = "proximos" | "resultados";

/** Temporada inteira, por campeonato, time, mês e dia. */
export function Calendario({ pacote }: { pacote: Pacote }) {
  const agora = useAgora();
  const base = agora ?? pacote.geradoEm;
  const hoje = emBrasilia(base).dia;
  const [vista, setVista] = useState<Vista>("proximos");
  const [competicao, setCompeticao] = useState(TODOS);
  const [timeEscolhido, setTime] = useState(TODOS);
  const [mesEscolhido, setMes] = useState("");
  const [diaEscolhido, setDia] = useState<number | null>(null);

  const jogos = useJogos(pacote);
  const daCompeticao = jogos.filter((j) => competicao === TODOS || j.competicao === competicao);
  const times = [...new Set(daCompeticao.flatMap((j) => [j.casa.nome, j.fora.nome]))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const time = times.includes(timeEscolhido) ? timeEscolhido : TODOS;

  const encerrado = (j: Jogo) => Boolean(j.placar) || situacaoDe(j, base) === "encerrado";
  const daVista = daCompeticao.filter(
    (j) => encerrado(j) === (vista === "resultados") && (time === TODOS || j.casa.nome === time || j.fora.nome === time),
  );
  if (vista === "resultados") daVista.reverse();

  const porDia = porDiaDe(daVista);
  const meses = [...new Set([...porDia.keys()].map(mesDoDia))];
  const mes = meses.includes(mesEscolhido) ? mesEscolhido : meses[0];
  const dias = [...porDia.keys()].filter((d) => mesDoDia(d) === mes);
  const dia = diaEscolhido !== null && dias.includes(diaEscolhido) ? diaEscolhido : dias[0];
  // Com um time escolhido, o mês inteiro cabe na tela, sem escolher o dia.
  const visiveis = time === TODOS ? dias.filter((d) => d === dia) : dias;

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className="claro bg-branco text-preto">
      <div className="conteiner py-8 sm:py-10">
        <h2 id="titulo-jogos" className="sr-only">Lista de jogos</h2>
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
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
          <label className="flex items-center gap-3 font-interface text-sm font-bold">
            Time
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="min-h-11 w-full min-w-0 rounded-full border border-preto/25 bg-branco px-4 font-semibold hover:border-preto sm:w-64"
            >
              <option>{TODOS}</option>
              {times.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>

        <Pilulas
          rotulo="Filtrar por campeonato"
          opcoes={[TODOS, ...pacote.competicoes.map((c) => c.nome).sort((a, b) => lugar(a) - lugar(b))].map((c) => ({ valor: c, nome: c }))}
          valor={competicao}
          aoMudar={setCompeticao}
        />

        {meses.length > 0 && (
          <div role="group" aria-label="Escolher o mês" className="rolagem-x mt-6 flex gap-6 border-b border-preto/15">
            {meses.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === mes}
                onClick={() => setMes(m)}
                className="-mb-px min-h-12 shrink-0 whitespace-nowrap border-b-4 border-transparent font-impacto text-xl uppercase text-cinza-escuro hover:text-preto focus-visible:-outline-offset-2 aria-pressed:border-preto aria-pressed:text-preto"
              >
                {nomeDoMes(m, hoje)}
              </button>
            ))}
          </div>
        )}
        {time === TODOS && dias.length > 0 && (
          <FaixaDeDias dias={dias} dia={dia} hoje={hoje} total={(d) => porDia.get(d)?.length ?? 0} aoMudar={setDia} />
        )}

        {visiveis.map((d) => (
          <div key={d} className="mt-8">
            <h3 className="inclinado font-impacto text-2xl uppercase">{rotuloDoDia(d, hoje).completo}</h3>
            <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-9">
              {porDia.get(d)?.map((j) => <Partida key={j.id} jogo={j} agora={agora} />)}
            </ul>
          </div>
        ))}
        {daVista.length === 0 && (
          <p className="py-16 font-impacto text-3xl uppercase">
            {vista === "proximos" ? "Nenhum jogo marcado com esse filtro" : "Nenhum resultado com esse filtro"}
          </p>
        )}
        <p className="mt-5 text-sm text-cinza-escuro">
          Horários de Brasília. Jogo com horário a definir aparece na data prevista e pode mudar de dia. Tabelas:
          fixturedownload.com, CBF, ESPN e Flashscore. Escudos são marcas dos clubes e das ligas.
        </p>
      </div>
    </section>
  );
}
