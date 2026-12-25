"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { useAgora } from "@/lib/agora";
import { emBrasilia, horaEmBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Camisa } from "./Camisa";
import { situacaoDe } from "./servico";
import type { Jogo, Time } from "./tipos";

const TODOS = "Todos";
const DIAS_NA_FAIXA = 8;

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
  const principal = lista.find((j) => j.destaque && j.foto) ?? lista.find((j) => j.destaque) ?? lista[0];

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className="claro bg-branco text-preto">
      <div className="secao conteiner">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="titulo-jogos" className="titulo-secao">Jogos</h2>
          <p className="pb-2 text-sm text-cinza-escuro">Horários de Brasília</p>
        </div>

        <div role="group" aria-label="Escolher o dia" className="rolagem-x -mx-5 mt-6 flex gap-1.5 px-5 sm:mx-0 sm:px-0">
          {dias.map((d) => {
            const rotulo = rotuloDoDia(d, hoje ?? -1);
            const total = porDia.get(d)?.length ?? 0;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={d === dia}
                onClick={() => setDiaEscolhido(d)}
                className="group min-w-[5.5rem] flex-1 bg-[#f1f1f1] px-2 pb-3 pt-2.5 text-center transition-colors hover:bg-[#e4e4e4] aria-pressed:bg-preto aria-pressed:text-branco"
              >
                <span className="rotulo block">{rotulo.nome}</span>
                <span className="numeros block font-impacto text-[2.4rem] leading-[1.15]">{rotulo.numero}</span>
                <span className="block text-xs text-cinza-escuro group-aria-pressed:text-cinza">
                  {total === 1 ? "1 jogo" : `${total} jogos`}
                </span>
                <span className="sr-only">{rotulo.completo}</span>
              </button>
            );
          })}
        </div>

        {competicoes.length > 2 && (
          <Abas claro rotulo="Filtrar por competição" opcoes={competicoes} valor={filtro} aoMudar={setCompeticao} className="mt-5" />
        )}

        {principal && <JogoPrincipal key={principal.id} jogo={principal} agora={agora} />}
        <ul className="mt-2 grid gap-2">
          {lista
            .filter((j) => j !== principal)
            .map((j) => (
              <Partida key={j.id} jogo={j} agora={agora} />
            ))}
        </ul>
        <p className="mt-5 text-sm text-cinza-escuro">
          Tabela da Premier League: openfootball. Horários e canais podem mudar; confira com a emissora.
        </p>
      </div>
    </section>
  );
}

/** Fundo da faixa: a cor de cada time, a foto do estádio e o clarão no meio. */
function Encontro({ jogo, sizes }: { jogo: Jogo; sizes: string }) {
  const { casa, fora, foto } = jogo;
  return (
    <span aria-hidden className="absolute inset-0 overflow-hidden bg-preto">
      <span className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${casa.cor} 49.9%, ${fora.cor} 50%)` }} />
      {foto && (
        <Image key={foto} src={foto} alt="" fill sizes={sizes} className="object-cover opacity-55 mix-blend-luminosity transition-transform duration-1000 ease-suave group-hover:scale-105" />
      )}
      <span
        className="absolute inset-0"
        style={{
          background: `linear-gradient(100deg, transparent 38%, rgb(255 255 255 / .16) 47%, rgb(255 246 190 / .95) 49.9%, rgb(255 246 190 / .95) 50.1%, rgb(255 255 255 / .16) 53%, transparent 62%)`,
        }}
      />
      <span className="absolute inset-0 bg-linear-to-r from-preto/90 via-transparent via-45% to-preto/85" />
    </span>
  );
}

function Estado({ jogo, agora }: { jogo: Jogo; agora: number | null }) {
  const situacao = agora === null ? "agendado" : situacaoDe(jogo, agora);
  if (situacao === "em andamento") return <span className="bg-amarelo px-2 py-0.5 text-xs font-bold text-preto">EM ANDAMENTO</span>;
  if (situacao === "encerrado") return <span className="text-sm text-branco/80">Encerrado</span>;
  return null;
}

function JogoPrincipal({ jogo, agora }: { jogo: Jogo; agora: number | null }) {
  return (
    <article className="group relative isolate mt-5 overflow-hidden text-branco">
      <div className="absolute inset-0 -z-10">
        <Encontro jogo={jogo} sizes="100vw" />
        <span aria-hidden className="absolute inset-0 bg-linear-to-t from-preto via-preto/30 to-transparent" />
      </div>
      <div className="grid gap-y-8 p-5 pt-6 sm:p-9">
        <p className="rotulo flex flex-wrap items-center justify-between gap-3">
          <span>
            {jogo.competicao}
            {jogo.rodada ? `, rodada ${jogo.rodada}` : ""}
          </span>
          <Estado jogo={jogo} agora={agora} />
        </p>
        <h3 className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-10">
          <LadoGrande time={jogo.casa} />
          <span className="text-center">
            {jogo.placar ? (
              <span className="numeros font-impacto text-5xl sm:text-8xl">{jogo.placar.join(" - ")}</span>
            ) : (
              <span className="numeros font-impacto text-[2.6rem] leading-none sm:text-8xl">{horaEmBrasilia(jogo.inicio)}</span>
            )}
          </span>
          <LadoGrande time={jogo.fora} />
        </h3>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            {jogo.destaque && <p className="max-w-[48ch] text-lg font-medium">{jogo.destaque}</p>}
            <p className="mt-1 text-sm text-branco/80">{[jogo.local, jogo.transmissao].filter(Boolean).join(" · ")}</p>
          </div>
          <Links jogo={jogo} />
        </div>
      </div>
    </article>
  );
}

function LadoGrande({ time }: { time: Time }) {
  return (
    <span className="flex flex-col items-center gap-3 text-center">
      <Camisa camisa={time.camisa} className="w-[4.5rem] drop-shadow-[0_10px_18px_rgb(0_0_0/.5)] sm:w-32" />
      <span className="manchete text-xl uppercase sm:text-4xl">{time.nome}</span>
    </span>
  );
}

function Links({ jogo }: { jogo: Jogo }) {
  if (jogo.links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 text-sm sm:justify-end">
      {jogo.links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center underline decoration-branco/40 underline-offset-4 hover:decoration-branco">
            {l.nome}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Partida({ jogo, agora }: { jogo: Jogo; agora: number | null }) {
  return (
    <li>
      <details className="group overflow-hidden bg-preto text-branco">
        <summary className="relative isolate grid cursor-pointer list-none grid-cols-[4.6rem_1fr_1.5rem] items-center gap-x-3 px-4 py-4 focus-visible:-outline-offset-4 focus-visible:outline-amarelo! sm:min-h-[6.5rem] sm:grid-cols-[8.5rem_1fr_8.5rem] sm:px-7 [&::-webkit-details-marker]:hidden">
          <span className="absolute inset-0 -z-10">
            <Encontro jogo={jogo} sizes="90vw" />
          </span>
          <span>
            <span className="numeros block font-impacto text-[1.9rem] leading-[1.15] sm:text-[2.6rem]">{horaEmBrasilia(jogo.inicio)}</span>
            <span className="block text-xs text-branco/85 sm:text-sm">{jogo.competicao}</span>
          </span>
          <span className="grid gap-2 sm:grid-cols-2 sm:gap-0">
            <span className="flex items-center gap-3 sm:flex-row-reverse sm:gap-5 sm:pr-9">
              <Camisa camisa={jogo.casa.camisa} className="w-7 sm:w-14" />
              <span className="manchete text-xl sm:text-right sm:text-[2rem]">{jogo.casa.nome}</span>
              {jogo.placar && <span className="numeros ml-auto font-impacto text-2xl sm:mr-auto sm:ml-0 sm:text-4xl">{jogo.placar[0]}</span>}
            </span>
            <span className="flex items-center gap-3 sm:gap-5 sm:pl-9">
              <Camisa camisa={jogo.fora.camisa} className="w-7 sm:w-14" />
              <span className="manchete text-xl sm:text-[2rem]">{jogo.fora.nome}</span>
              {jogo.placar && <span className="numeros ml-auto font-impacto text-2xl sm:text-4xl">{jogo.placar[1]}</span>}
            </span>
          </span>
          <span className="flex items-center justify-end gap-3 text-right">
            <span className="hidden sm:block">
              <Estado jogo={jogo} agora={agora} />
            </span>
            <ChevronDown size={22} aria-hidden className="shrink-0 transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="grid items-end gap-x-10 gap-y-4 px-4 py-5 sm:grid-cols-[auto_auto_1fr] sm:px-7">
          {jogo.local && <Dado rotulo="Local" valor={jogo.local} />}
          <Dado rotulo="Onde assistir" valor={jogo.transmissao ?? "Canal não divulgado"} />
          <Links jogo={jogo} />
          {jogo.destaque && <p className="sm:col-span-3">{jogo.destaque}</p>}
        </div>
      </details>
    </li>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <p>
      <span className="block text-sm text-cinza">{rotulo}</span>
      {valor}
    </p>
  );
}
