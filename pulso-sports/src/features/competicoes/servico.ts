import "server-only";
import { sql } from "@/lib/banco";
import { linhas } from "@/lib/listas";
import { competicoes } from "./dados";
import type { Competicao } from "./tipos";

type Registro = {
  id: string; nome: string; modalidade: string; abrangencia: Competicao["abrangencia"]; resumo: string; sobre: string;
  imagem: string; alt: string; tabela_titulo: string | null; unidade: string | null; linhas: string; artilharia: string;
  atualizada: string | null; fonte_nome: string | null; fonte_url: string | null;
};

export async function listarCompeticoes(): Promise<Competicao[]> {
  if (!sql) return competicoes;
  const registros = await sql<Registro[]>`select *, atualizada::text as atualizada from competicoes order by ordem, nome`;
  return registros.map((r) => {
    const tabela = linhas(r.linhas).map(([nome, valor]) => ({ nome, valor }));
    return {
      id: r.id,
      nome: r.nome,
      modalidade: r.modalidade,
      abrangencia: r.abrangencia,
      resumo: r.resumo,
      sobre: r.sobre,
      imagem: r.imagem,
      alt: r.alt,
      tabela: tabela.length ? { titulo: r.tabela_titulo ?? "Classificação", unidade: r.unidade ?? undefined, linhas: tabela } : undefined,
      artilharia: linhas(r.artilharia).map(([nome, time, gols, foto]) => ({ nome, time, gols: Number(gols) || 0, foto })),
      atualizada: r.atualizada ?? undefined,
      fonte: r.fonte_nome && r.fonte_url ? { nome: r.fonte_nome, url: r.fonte_url } : undefined,
    };
  });
}
