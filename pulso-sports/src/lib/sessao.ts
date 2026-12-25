import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { exigirBanco, sql } from "./banco";

const COOKIE = "pulso_sessao";
const DIAS = 7;

export type Usuario = { id: string; nome: string; email: string; papel: "admin" | "editor" };

/** O banco guarda só o resumo do token: vazar a tabela não dá acesso. */
const resumo = (token: string) => createHash("sha256").update(token).digest("hex");

export async function abrirSessao(usuarioId: string) {
  const db = exigirBanco();
  const token = randomBytes(32).toString("base64url");
  const expira = new Date(Date.now() + DIAS * 86_400_000);
  await db`delete from sessoes where expira_em < now()`;
  await db`insert into sessoes (token_hash, usuario_id, expira_em) values (${resumo(token)}, ${usuarioId}, ${expira})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expira,
  });
}

export async function fecharSessao() {
  const loja = await cookies();
  const token = loja.get(COOKIE)?.value;
  if (token && sql) await sql`delete from sessoes where token_hash = ${resumo(token)}`;
  loja.delete(COOKIE);
}

export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !sql) return null;
  const [u] = await sql<Usuario[]>`
    select u.id, u.nome, u.email, u.papel from sessoes s join usuarios u on u.id = s.usuario_id
    where s.token_hash = ${resumo(token)} and s.expira_em > now() and u.ativo`;
  return u ?? null;
});

/** Chamado em toda página e toda ação do painel, não só no layout. */
export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/admin/entrar");
  return usuario;
}
