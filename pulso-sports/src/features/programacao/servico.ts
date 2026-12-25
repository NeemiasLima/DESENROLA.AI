import { grade } from "./dados";
import type { Grade, Programa } from "./tipos";
import { paraMinutos } from "@/lib/tempo";

export async function obterGrade(): Promise<Grade> {
  return grade;
}

/** Programas de um dia da semana (0 = domingo). */
export const programasDoDia = (g: Grade, diaDaSemana: number): Programa[] =>
  diaDaSemana === 0 || diaDaSemana === 6 ? g.fimDeSemana : g.semana;

export const indiceNoAr = (programas: Programa[], minutos: number) =>
  programas.findIndex(
    (p) => minutos >= paraMinutos(p.inicio) && minutos < paraMinutos(p.fim),
  );
