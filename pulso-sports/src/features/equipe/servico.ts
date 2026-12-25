import "server-only";
import { sql } from "@/lib/banco";
import { equipe } from "./dados";
import type { Profissional } from "./tipos";

export async function listarEquipe(): Promise<Profissional[]> {
  if (!sql) return equipe;
  return sql<Profissional[]>`
    select id, nome, cargo, area, especialidade, bio, programa, imagem from profissionais order by ordem, nome`;
}
