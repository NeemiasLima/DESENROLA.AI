"use client";

import { CalendarPlus, Check } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { usePainel } from "@/components/layout/Painel";
import type { Profissional } from "@/features/equipe/tipos";
import { useAgora } from "@/lib/agora";
import { baixarLembrete } from "@/lib/calendario";
import { emBrasilia, instanteDe, paraMinutos, rotuloDoDia } from "@/lib/tempo";
import { indiceNoAr, programasDoDia } from "./servico";
import type { Grade, Programa } from "./tipos";

export function Programacao({ grade, equipe }: { grade: Grade; equipe: Profissional[] }) {
  const { abrir } = usePainel();
  const agora = useAgora();
  const tempo = agora === null ? null : emBrasilia(agora);
  const [emDias, setEmDias] = useState(0);
  const [salvo, setSalvo] = useState<string | null>(null);

  const quem = (id?: string) => equipe.find((p) => p.id === id);
  const programasHoje = tempo ? programasDoDia(grade, tempo.diaDaSemana) : grade.semana;
  const noAr = tempo ? programasHoje[indiceNoAr(programasHoje, tempo.minutos)] : undefined;
  // De madrugada o ar é de reprises: a foto fica com quem abre o próximo programa.
  const proximo = noAr && programasHoje[programasHoje.indexOf(noAr) + 1];
  const rosto = quem(noAr?.apresentador ?? proximo?.apresentador) ?? equipe[3];

  const diaExibido = tempo ? tempo.dia + emDias : null;
  const programas =
    diaExibido === null ? grade.semana : programasDoDia(grade, (((diaExibido + 4) % 7) + 7) % 7);

  function lembrar(p: Programa) {
    if (diaExibido === null) return;
    baixarLembrete({
      titulo: p.nome,
      descricao: `${p.descricao} Pulso Sports, programação demonstrativa.`,
      inicio: instanteDe(diaExibido, paraMinutos(p.inicio)),
      fim: instanteDe(diaExibido, paraMinutos(p.fim)),
    });
    setSalvo(`${diaExibido}-${p.inicio}`);
  }

  return (
    <section id="programacao" aria-labelledby="titulo-programacao" className="bg-grafite">
      <div className="secao conteiner">
        <h2 id="titulo-programacao" className="titulo-secao">
          Do primeiro café <br className="hidden sm:block" />
          ao último apito
        </h2>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <button
              type="button"
              onClick={() => abrir({ tipo: "profissional", id: rosto.id })}
              aria-label={`Ver o perfil de ${rosto.nome}`}
              className="group relative block aspect-[5/4.6] w-full overflow-hidden bg-preto"
            >
              <span aria-hidden className="absolute -inset-y-4 left-[34%] w-[42%] -skew-x-[10deg] bg-amarelo" />
              <Image
                key={rosto.id}
                src={rosto.imagem}
                alt=""
                fill
                sizes="(min-width: 1024px) 34vw, 100vw"
                className="object-contain object-bottom transition-transform duration-700 ease-suave group-hover:scale-[1.03]"
              />
            </button>
            <div className="mt-5" aria-live="polite">
              <p className="rotulo flex items-center gap-2 text-amarelo">
                <span className="pisca size-2 rounded-full bg-amarelo" aria-hidden /> No ar agora
              </p>
              <p className="mt-1 min-h-[1.1em] font-impacto text-[clamp(2.4rem,4vw,3.6rem)] uppercase leading-[1.1]">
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
                const marcado = salvo === `${diaExibido}-${p.inicio}`;
                return (
                  <li
                    key={p.inicio}
                    aria-current={ativo ? "true" : undefined}
                    className="relative grid grid-cols-[4.4rem_1fr_auto] gap-x-3 border-b border-branco/12 py-5 aria-[current]:before:absolute aria-[current]:before:inset-y-0 aria-[current]:before:-left-5 aria-[current]:before:w-1 aria-[current]:before:bg-amarelo sm:grid-cols-[6rem_1fr_auto] sm:gap-x-5"
                  >
                    <span className={`numeros font-impacto text-2xl leading-[1.15] sm:text-3xl ${ativo ? "text-amarelo" : passou ? "text-cinza" : ""}`}>
                      {p.inicio}
                    </span>
                    <div>
                      <h3 className={`manchete text-2xl sm:text-[1.75rem] ${passou ? "text-cinza" : ""}`}>{p.nome}</h3>
                      <p className="mt-1 text-[0.9375rem] text-cinza">{p.descricao}</p>
                      <p className="rotulo mt-2 flex flex-wrap gap-x-3 font-medium text-cinza">
                        <span className={p.tipo === "Ao vivo" ? "font-semibold text-branco" : ""}>{p.tipo}</span>
                        {apresentador && <span>Com {apresentador.nome}</span>}
                      </p>
                    </div>
                    {!passou && !ativo && p.tipo !== "Reprise" && (
                      <button
                        type="button"
                        onClick={() => lembrar(p)}
                        aria-label={marcado ? `Lembrete de ${p.nome} baixado` : `Adicionar ${p.nome} ao calendário`}
                        title="Adicionar ao calendário"
                        className={`grid size-11 place-items-center self-center transition-colors ${
                          marcado ? "bg-amarelo text-preto" : "text-cinza hover:bg-preto hover:text-amarelo"
                        }`}
                      >
                        {marcado ? <Check size={20} aria-hidden /> : <CalendarPlus size={20} aria-hidden />}
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 text-sm text-cinza">Horário de Brasília. Programas e apresentadores são fictícios.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
