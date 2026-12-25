"use client";

import type { Profissional } from "@/features/equipe/tipos";
import { useAgora } from "@/lib/agora";
import { emBrasilia, paraMinutos } from "@/lib/tempo";
import { indiceNoAr, programasDoDia } from "./servico";
import type { Grade } from "./tipos";

/** Faixa da abertura com o programa do horário atual. */
export function NoArAgora({ grade, equipe }: { grade: Grade; equipe: Profissional[] }) {
  const agora = useAgora();
  const tempo = agora === null ? null : emBrasilia(agora);
  const programas = tempo && programasDoDia(grade, tempo.diaDaSemana);
  const programa = tempo && programas ? programas[indiceNoAr(programas, tempo.minutos)] : undefined;
  const quem = equipe.find((p) => p.id === programa?.apresentador);

  const progresso =
    tempo && programa
      ? (tempo.minutos - paraMinutos(programa.inicio)) / (paraMinutos(programa.fim) - paraMinutos(programa.inicio))
      : 0;

  return (
    <a
      href="#programacao"
      className="group relative block border-t border-branco/20 pt-3.5"
    >
      <span
        aria-hidden
        className="absolute -top-px left-0 h-0.5 w-full origin-left bg-amarelo"
        style={{ transform: `scaleX(${progresso})` }}
      />
      <span className="rotulo flex items-center gap-2 text-amarelo">
        <span className="pisca size-2 rounded-full bg-amarelo" aria-hidden /> No ar agora
        <span className="numeros ml-auto font-medium text-cinza">{programa ? `até ${programa.fim.replace("24:00", "00:00")}` : ""}</span>
      </span>
      <span className="manchete mt-1 block min-h-[1.05em] text-[1.75rem] transition-colors group-hover:text-amarelo">
        {programa?.nome}
      </span>
      <span className="block min-h-6 text-sm text-cinza">
        {programa && (quem ? `Com ${quem.nome}` : "Reprise da programação")}
      </span>
    </a>
  );
}
