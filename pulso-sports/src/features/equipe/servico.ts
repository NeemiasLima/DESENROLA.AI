import { equipe } from "./dados";
import type { Profissional } from "./tipos";

export async function listarEquipe(): Promise<Profissional[]> {
  return equipe;
}
