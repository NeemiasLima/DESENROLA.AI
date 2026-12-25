import "server-only";
import { sql } from "@/lib/banco";
import { grade } from "./dados";
import type { Grade, Programa } from "./tipos";

export async function obterGrade(): Promise<Grade> {
  if (!sql) return grade;
  const registros = await sql<(Programa & { dias: string })[]>`
    select nome, descricao, dias, inicio, fim, apresentador, tipo from programas order by inicio`;
  return {
    semana: registros.filter((r) => r.dias === "semana"),
    fimDeSemana: registros.filter((r) => r.dias === "fim de semana"),
  };
}
