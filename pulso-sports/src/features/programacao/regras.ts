import { paraMinutos } from "@/lib/tempo";
import type { Grade, Programa } from "./tipos";

/** Programas de um dia da semana (0 = domingo). */
export const programasDoDia = (g: Grade, diaDaSemana: number): Programa[] =>
  diaDaSemana === 0 || diaDaSemana === 6 ? g.fimDeSemana : g.semana;

export const indiceNoAr = (programas: Programa[], minutos: number) =>
  programas.findIndex((p) => minutos >= paraMinutos(p.inicio) && minutos < paraMinutos(p.fim));
