import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { exigirBanco } from "./banco";

/** Identifica quem pede sem guardar o IP: só um resumo dele. */
export async function origemDoPedido(): Promise<string> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHash("sha256").update(`pulso:${ip}`).digest("hex").slice(0, 24);
}

/** Registra uma tentativa e diz se a chave passou do limite na janela. */
export async function passouDoLimite(chave: string, maximo: number, minutos: number): Promise<boolean> {
  const sql = exigirBanco();
  await sql`delete from tentativas where em < now() - interval '1 day'`;
  await sql`insert into tentativas (chave) values (${chave})`;
  const [{ total }] = await sql<{ total: number }[]>`
    select count(*)::int as total from tentativas
    where chave = ${chave} and em > now() - make_interval(mins => ${minutos})`;
  return total > maximo;
}
