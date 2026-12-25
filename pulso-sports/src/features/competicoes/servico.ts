import "server-only";
import { cache } from "react";
import { sql } from "@/lib/banco";
import { colocarEmDia } from "./automatico";
import { competicoes } from "./dados";
import { montarCompeticao } from "./regras";
import type { Competicao, RegistroDeCompeticao } from "./tipos";

export const listarCompeticoes = cache(async (): Promise<Competicao[]> => {
  const registros = sql
    ? await sql<RegistroDeCompeticao[]>`select *, atualizada::text as atualizada from competicoes order by ordem, nome`
    : competicoes;
  return colocarEmDia(registros.map(montarCompeticao));
});
