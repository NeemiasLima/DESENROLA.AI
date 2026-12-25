import "server-only";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
const global_ = globalThis as unknown as { __pulsoSql?: postgres.Sql };

/**
 * Conexão única por processo. Sem DATABASE_URL o site público funciona com o
 * conteúdo de lançamento (arquivos dados.ts) e o painel pede a configuração.
 * `prepare: false` é exigido pelo pooler do Supabase.
 */
export const sql: postgres.Sql | null = url
  ? (global_.__pulsoSql ??= postgres(url, { max: 5, prepare: false, onnotice: () => {} }))
  : null;

export function exigirBanco(): postgres.Sql {
  if (!sql) throw new Error("Defina DATABASE_URL para usar o painel.");
  return sql;
}
