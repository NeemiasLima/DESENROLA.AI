import { noticias } from "./dados";
import type { Noticia } from "./tipos";

/** Ponto único de leitura. Na etapa 6 passa a consultar o Supabase. */
export async function listarNoticias(): Promise<Noticia[]> {
  return [...noticias].sort((a, b) => b.data.localeCompare(a.data));
}
