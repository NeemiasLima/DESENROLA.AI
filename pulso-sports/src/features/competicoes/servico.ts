import { competicoes } from "./dados";
import type { Competicao } from "./tipos";

export async function listarCompeticoes(): Promise<Competicao[]> {
  return competicoes;
}
