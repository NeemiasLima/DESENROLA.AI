"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { exigirBanco } from "@/lib/banco";
import { origemDoPedido, passouDoLimite } from "@/lib/limite";
import { conferirSenha, gerarHash } from "@/lib/senha";
import { abrirSessao, exigirUsuario, fecharSessao } from "@/lib/sessao";
import { paraSlug } from "@/lib/texto";
import { idValido, opcoesDe } from "./dados";
import { guardarImagem } from "./imagem";
import { acharRecurso } from "./recursos";
import { lerFormulario } from "./validacao";

export type Resposta = { aviso?: string; erros?: Record<string, string>; ok?: boolean };

const codigoDoErro = (e: unknown) => (e as { code?: string })?.code;
const SEM_PERMISSAO = "Só administradores podem excluir.";

/** Hash de uma senha qualquer: e-mail inexistente demora o mesmo que um real. */
let hashFalso: Promise<string> | undefined;

export async function entrar(_: Resposta, form: FormData): Promise<Resposta> {
  const dados = z
    .object({ email: z.string().trim().toLowerCase().max(200), senha: z.string().min(1).max(200) })
    .safeParse({ email: form.get("email"), senha: form.get("senha") });
  if (!dados.success || !dados.data.email) return { aviso: "Informe e-mail e senha." };
  const { email, senha } = dados.data;

  const [porOrigem, porConta] = [
    await passouDoLimite(`entrar:${await origemDoPedido()}`, 10, 15),
    await passouDoLimite(`conta:${email}`, 20, 15),
  ];
  if (porOrigem || porConta) return { aviso: "Muitas tentativas. Espere 15 minutos." };

  const sql = exigirBanco();
  const [usuario] = await sql<{ id: string; senha_hash: string }[]>`
    select id, senha_hash from usuarios where email = ${email} and ativo`;
  const confere = await conferirSenha(senha, usuario?.senha_hash ?? (await (hashFalso ??= gerarHash("sem conta"))));
  if (!usuario || !confere) return { aviso: "E-mail ou senha incorretos." };

  await abrirSessao(usuario.id);
  redirect("/admin");
}

export async function sair() {
  await fecharSessao();
  redirect("/admin/entrar");
}

/** Cria (sem id) ou altera um item de qualquer recurso. */
export async function salvar(recursoId: string, id: string | null, form: FormData): Promise<Resposta> {
  await exigirUsuario();
  const recurso = acharRecurso(recursoId);
  if (!recurso || (id !== null && !idValido(recurso, id))) return { aviso: "Item não encontrado." };

  const opcoes = await opcoesDe(recurso);
  const validos = Object.fromEntries(Object.entries(opcoes).map(([nome, lista]) => [nome, lista.map((o) => o.valor)]));

  // Com arquivo escolhido, o endereço da imagem só existe depois do envio.
  const arquivo = form.get("imagem__arquivo");
  const temArquivo = arquivo instanceof File && arquivo.size > 0;
  if (temArquivo) form.set("imagem", "/midia/pendente");
  const { valores, erros } = lerFormulario(recurso, form, validos);

  if (recurso.id === "jogos" && (valores.placar_casa === null) !== (valores.placar_fora === null)) {
    erros[valores.placar_casa === null ? "placar_casa" : "placar_fora"] = "Preencha os dois placares, ou nenhum.";
  }
  if (recurso.id === "noticias" && !erros.titulo) valores.slug ??= paraSlug(String(valores.titulo)).slice(0, 110).replace(/-$/, "");
  if (Object.keys(erros).length) return { erros, aviso: "Confira os campos marcados." };

  if (temArquivo) {
    const imagem = await guardarImagem(arquivo);
    if ("erro" in imagem) return { erros: { imagem: imagem.erro }, aviso: "Confira os campos marcados." };
    valores.imagem = imagem.url;
  }

  const sql = exigirBanco();
  const colunas = recurso.campos.map((c) => c.nome);
  try {
    await sql.begin(async (tx) => {
      if (recurso.id === "noticias" && valores.destaque) {
        await tx`update noticias set destaque = null where destaque = ${String(valores.destaque)}::int`;
      }
      if (id === null) {
        const linha = recurso.chave === "texto" ? { ...valores, id: paraSlug(String(valores.nome)) } : valores;
        await tx`insert into ${tx(recurso.id)} ${tx(linha as Record<string, string>, ...(Object.keys(linha) as never[]))}`;
        return;
      }
      if (recurso.id === "competicoes") {
        // Os jogos são ligados pelo nome da competição.
        await tx`update jogos set competicao = ${String(valores.nome)} where competicao = (select nome from competicoes where id = ${id})`;
      }
      const alterados = await tx`
        update ${tx(recurso.id)} set ${tx(valores as Record<string, string>, ...(colunas as never[]))} where id = ${id} returning id`;
      if (alterados.length === 0) throw new Error("sumiu");
      if (recurso.id === "noticias") await tx`update noticias set atualizado_em = now() where id = ${id}`;
    });
  } catch (e) {
    if (codigoDoErro(e) === "23505") {
      return recurso.id === "noticias"
        ? { erros: { slug: "Já existe uma notícia com este endereço." }, aviso: "Confira os campos marcados." }
        : { erros: { nome: "Já existe um item com este nome." }, aviso: "Confira os campos marcados." };
    }
    if ((e as Error).message === "sumiu") return { aviso: "Este item foi excluído por outra pessoa." };
    console.error("Falha ao salvar", recurso.id, codigoDoErro(e) ?? e);
    return { aviso: "Não foi possível salvar. Tente de novo." };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${recurso.id}?aviso=salvo`);
}

export async function excluir(recursoId: string, id: string): Promise<Resposta> {
  const usuario = await exigirUsuario();
  if (usuario.papel !== "admin") return { aviso: SEM_PERMISSAO };
  const recurso = acharRecurso(recursoId);
  if (!recurso || !idValido(recurso, id)) return { aviso: "Item não encontrado." };
  const sql = exigirBanco();
  try {
    await sql`delete from ${sql(recurso.id)} where id = ${id}`;
  } catch (e) {
    if (codigoDoErro(e) === "23503" || codigoDoErro(e) === "23001") {
      return { aviso: "Há notícias nesta categoria. Mude a categoria delas antes de excluir." };
    }
    console.error("Falha ao excluir", recurso.id, codigoDoErro(e) ?? e);
    return { aviso: "Não foi possível excluir. Tente de novo." };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${recurso.id}?aviso=excluido`);
}

/** Troca de uma vez as três notícias em destaque na página inicial. */
export async function salvarDestaques(_: Resposta, form: FormData): Promise<Resposta> {
  await exigirUsuario();
  const ids = [1, 2, 3].map((n) => String(form.get(`destaque-${n}`) ?? ""));
  const escolhidos = ids.filter(Boolean);
  if (escolhidos.some((i) => !/^\d{1,9}$/.test(i))) return { aviso: "Escolha notícias da lista." };
  if (new Set(escolhidos).size !== escolhidos.length) return { aviso: "Escolha notícias diferentes em cada posição." };
  const sql = exigirBanco();
  await sql.begin(async (tx) => {
    await tx`update noticias set destaque = null where destaque is not null`;
    for (const [i, id] of ids.entries()) {
      if (id) await tx`update noticias set destaque = ${i + 1} where id = ${id} and publicado`;
    }
  });
  revalidatePath("/", "layout");
  return { ok: true, aviso: "Destaques atualizados na página inicial." };
}

export async function marcarMensagem(form: FormData) {
  await exigirUsuario();
  const id = String(form.get("id"));
  if (!/^\d{1,9}$/.test(id)) return;
  await exigirBanco()`update mensagens set lida = not lida where id = ${id}`;
  revalidatePath("/admin/mensagens");
}

export async function excluirMensagem(id: string): Promise<Resposta> {
  const usuario = await exigirUsuario();
  if (usuario.papel !== "admin") return { aviso: SEM_PERMISSAO };
  if (!/^\d{1,9}$/.test(id)) return { aviso: "Mensagem não encontrada." };
  await exigirBanco()`delete from mensagens where id = ${id}`;
  revalidatePath("/admin/mensagens");
  return { ok: true };
}
