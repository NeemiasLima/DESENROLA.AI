import "server-only";
import { sql } from "@/lib/banco";
import { linhas, paragrafos } from "@/lib/listas";
import { noticiasDaAgenciaBrasil } from "./agenciaBrasil";
import { noticiasDaESPN } from "./automatico";
import { categorias, noticias } from "./dados";
import type { Noticia } from "./tipos";

type Registro = {
  slug: string; titulo: string; linha_fina: string; categoria: string; competicao: string | null; data: string;
  imagem: string; alt: string; credito_texto: string; credito_url: string; corpo: string; fontes: string; destaque: 1 | 2 | 3 | null;
};

const doBanco = (r: Registro): Noticia => ({
  slug: r.slug,
  titulo: r.titulo,
  linhaFina: r.linha_fina,
  categoria: r.categoria,
  competicao: r.competicao ?? undefined,
  data: r.data,
  imagem: r.imagem,
  alt: r.alt,
  credito: { texto: r.credito_texto, url: r.credito_url },
  corpo: paragrafos(r.corpo),
  fontes: linhas(r.fontes).filter(([, url]) => url).map(([nome, url]) => ({ nome, url })),
  destaque: r.destaque ?? undefined,
});

/** Destaque vale por três dias: depois disso, manda a data. */
const DESTAQUE_VALE = 3 * 86_400_000;

/** O que a redação publicou, no código ou no painel. */
export async function listarNoticiasDaRedacao(): Promise<Noticia[]> {
  if (!sql) return [...noticias].sort((a, b) => b.data.localeCompare(a.data));
  const registros = await sql<Registro[]>`
    select slug, titulo, linha_fina, categoria, competicao, data::text as data, imagem, alt,
           credito_texto, credito_url, corpo, fontes, destaque
    from noticias where publicado order by data desc, id desc limit 200`;
  return registros.map(doBanco);
}

/** Redação, Agência Brasil e ESPN juntas, da mais nova para a mais antiga. */
export async function listarNoticias(): Promise<Noticia[]> {
  const [daRedacao, daAgencia, daESPN] = await Promise.all([listarNoticiasDaRedacao(), noticiasDaAgenciaBrasil(), noticiasDaESPN()]);
  const agora = Date.now();
  return [...daRedacao, ...daAgencia, ...daESPN]
    .map((n) => (agora - Date.parse(n.data) > DESTAQUE_VALE ? { ...n, destaque: undefined } : n))
    .sort((a, b) => b.data.localeCompare(a.data));
}

export async function obterNoticia(slug: string): Promise<Noticia | undefined> {
  return (await listarNoticias()).find((n) => n.slug === slug && !n.externo);
}

export async function listarCategorias(): Promise<string[]> {
  if (!sql) return categorias;
  return (await sql<{ nome: string }[]>`select nome from categorias order by ordem, nome`).map((c) => c.nome);
}
