import "server-only";
import { sql } from "@/lib/banco";
import { competicoes } from "./dados";
import { montarCompeticao } from "./regras";
import type { Competicao, RegistroDeCompeticao } from "./tipos";

export async function listarCompeticoes(): Promise<Competicao[]> {
  const registros = sql
    ? await sql<RegistroDeCompeticao[]>`select *, atualizada::text as atualizada from competicoes order by ordem, nome`
    : competicoes;
  return registros.map(montarCompeticao);
}
