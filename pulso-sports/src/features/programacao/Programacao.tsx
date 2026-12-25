"use client";

import Image from "next/image";
import { useState } from "react";
import { Elo } from "@/components/ui/Elo";
import type { Profissional } from "@/features/equipe/tipos";
import { useAgora } from "@/lib/agora";
import { emBrasilia, paraMinutos, rotuloDoDia } from "@/lib/tempo";
import { indiceNoAr, programasDoDia } from "./regras";
import type { Grade } from "./tipos";

export function Programacao({ grade, equipe, semTitulo = false }: { grade: Grade; equipe: Profissional[]; semTitulo?: boolean }) {
  const agora = useAgora();
  const tempo = agora === null ? null : emBrasilia(agora);
  const [emDias, setEmDias] = useState(0);

  const quem = (id?: string | null) => equipe.find((p) => p.id === id);
  const programasHoje = tempo ? programasDoDia(grade, tempo.diaDaSemana) : grade.semana;
  const noAr = tempo ? programasHoje[indiceNoAr(programasHoje, tempo.minutos)] : undefined;
  // De madrugada o ar é de reprises: a foto fica com quem abre o próximo programa.
  const proximo = noAr && programasHoje[programasHoje.indexOf(noAr) + 1];
  const rosto = quem(noAr?.apresentador ?? proximo?.apresentador) ?? equipe[0];

  const diaExibido = tempo ? tempo.dia + emDias : null;
  const programas =
    diaExibido === null ? grade.semana : programasDoDia(grade, (((diaExibido + 4) % 7) + 7) % 7);

  return (
    <section aria-label="Programação" className={semTitulo ? "" : "textura bg-grafite"}>
      <div className="secao conteiner">
        <h2 className={semTitulo ? "sr-only" : "titulo-secao"}>{semTitulo ? "Grade do dia" : "Programação"}</h2>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Elo
              href={`/equipe#${rosto.id}`}
              aria-label={`Ver o perfil de ${rosto.nome}`}
              className="relative block aspect-[5/4.4] w-full overflow-hidden bg-[#2b2b2b]"
            >
              <span aria-hidden className="absolute -inset-y-4 left-[38%] w-[34%] -skew-x-[10deg] bg-amarelo" />
              <Image key={rosto.id} src={rosto.imagem} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-contain object-bottom" />
            </Elo>
            <div className="mt-5" aria-live="polite">
              <p className="text-sm text-cinza">Neste horário</p>
              <p className="mt-1 min-h-[1.1em] font-impacto text-[clamp(2.2rem,3.4vw,3rem)] uppercase leading-[1.15]">
                {noAr?.nome}
              </p>
              <p className="mt-1 max-w-[42ch] text-branco/80">{noAr?.descricao}</p>
              {proximo && (
                <p className="numeros mt-3 text-sm text-cinza">
                  A seguir, às {proximo.inicio}: {proximo.nome}
                </p>
              )}
            </div>
          </div>

          <div>
            <div role="group" aria-label="Escolher o dia da grade" className="rolagem-x flex border-b border-branco/20">
              {Array.from({ length: 7 }, (_, i) => {
                const rotulo = tempo ? rotuloDoDia(tempo.dia + i, tempo.dia) : null;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={emDias === i}
                    onClick={() => setEmDias(i)}
                    className="rotulo -mb-px min-h-12 min-w-20 flex-1 border-b-2 border-transparent px-3 text-cinza transition-colors hover:text-branco aria-pressed:border-amarelo aria-pressed:text-branco"
                  >
                    {rotulo?.nome ?? (i === 0 ? "Hoje" : "")}
                    <span className="sr-only">{rotulo?.completo}</span>
                  </button>
                );
              })}
            </div>
            <ol>
              {programas.map((p) => {
                const ativo = emDias === 0 && p === noAr;
                const passou = emDias === 0 && tempo !== null && tempo.minutos >= paraMinutos(p.fim);
                const apresentador = quem(p.apresentador);
                return (
                  <li
                    key={p.inicio}
                    aria-current={ativo ? "true" : undefined}
                    className="relative grid grid-cols-[4.4rem_1fr] gap-x-3 border-b border-branco/12 py-4 aria-[current]:before:absolute aria-[current]:before:inset-y-0 aria-[current]:before:-left-5 aria-[current]:before:w-1 aria-[current]:before:bg-amarelo sm:grid-cols-[6rem_1fr] sm:gap-x-5"
                  >
                    <span className={`numeros font-impacto text-2xl leading-[1.15] sm:text-3xl ${ativo ? "text-amarelo" : passou ? "text-cinza" : ""}`}>
                      {p.inicio}
                    </span>
                    <div>
                      <h3 className={`manchete text-2xl sm:text-[1.75rem] ${passou ? "text-cinza" : ""}`}>{p.nome}</h3>
                      <p className="mt-0.5 text-[0.9375rem] text-cinza">
                        {p.descricao}
                        {apresentador && ` Com ${apresentador.nome}.`}
                      </p>

                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 text-sm text-cinza">Horário de Brasília. Grade demonstrativa, com programas e apresentadores fictícios.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
