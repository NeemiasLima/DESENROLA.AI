import "server-only";
import { exigirBanco } from "@/lib/banco";
import type { Campo, Origem, Recurso } from "./recursos";

export type Opcao = { valor: string; rotulo: string };
export type Item = { id: string } & Record<string, unknown>;
export const POR_PAGINA = 25;

async function daOrigem(origem: Origem): Promise<Opcao[]> {
  const sql = exigirBanco();
  switch (origem) {
    case "categorias":
      return sql<Opcao[]>`select nome as valor, nome as rotulo from categorias order by ordem, nome`;
    case "competicoes":
      return sql<Opcao[]>`select id as valor, nome as rotulo from competicoes order by ordem, nome`;
    case "nomesDeCompeticoes":
      return sql<Opcao[]>`select nome as valor, nome as rotulo from competicoes order by ordem, nome`;
    case "profissionais":
      return sql<Opcao[]>`select id as valor, nome as rotulo from profissionais order by ordem, nome`;
  }
}

/** Opções de cada campo de seleção do recurso. */
export async function opcoesDe(recurso: Recurso): Promise<Record<string, Opcao[]>> {
  const selecoes = recurso.campos.filter((c) => c.tipo === "selecao");
  const listas = await Promise.all(
    selecoes.map((c) => (c.origem ? daOrigem(c.origem) : (c.opcoes ?? []).map((o) => ({ valor: o, rotulo: o })))),
  );
  return Object.fromEntries(selecoes.map((c, i) => [c.nome, listas[i]]));
}

export async function listarItens(recurso: Recurso, busca: string, pagina: number) {
  const sql = exigirBanco();
  const alvo = `%${busca.replace(/[\\%_]/g, "\\$&")}%`;
  const onde = !busca
    ? sql``
    : recurso.id === "jogos"
      ? sql`where casa ilike ${alvo} or fora ilike ${alvo} or competicao ilike ${alvo}`
      : sql`where ${sql(recurso.titulo)} ilike ${alvo}`;
  const [itens, [{ total }]] = await Promise.all([
    sql<Item[]>`
      select id, ${sql([recurso.titulo, ...recurso.colunas])} from ${sql(recurso.id)} ${onde}
      order by ${sql.unsafe(recurso.ordem)} limit ${POR_PAGINA} offset ${(pagina - 1) * POR_PAGINA}`,
    sql<{ total: number }[]>`select count(*)::int as total from ${sql(recurso.id)} ${onde}`,
  ]);
  return { itens, total };
}

/** Id numérico inválido vira "não encontrado", e não erro do banco. */
export const idValido = (recurso: Recurso, id: string) =>
  recurso.chave === "texto" ? /^[a-z0-9-]{1,120}$/.test(id) : /^\d{1,9}$/.test(id);

export async function obterItem(recurso: Recurso, id: string): Promise<Item | undefined> {
  if (!idValido(recurso, id)) return undefined;
  const sql = exigirBanco();
  const [item] = await sql<Item[]>`select * from ${sql(recurso.id)} where id = ${id}`;
  return item;
}

/** Valor do banco no formato que o campo do formulário espera. */
export function paraCampo(campo: Campo, valor: unknown): string {
  if (valor === null || valor === undefined) return "";
  if (valor instanceof Date) {
    return campo.tipo === "instante"
      ? new Date(valor.getTime() - 3 * 3_600_000).toISOString().slice(0, 16)
      : valor.toISOString().slice(0, 10);
  }
  return String(valor);
}

/** O mesmo valor, para ler na lista. */
export function paraLer(campo: Campo | undefined, valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return "";
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  if (!campo) return String(valor);
  const texto = paraCampo(campo, valor);
  const data = /^(\d{4})-(\d{2})-(\d{2})(?:T(.*))?$/.exec(texto);
  return data ? `${data[3]}/${data[2]}/${data[1]}${data[4] ? ` ${data[4]}` : ""}` : texto;
}
