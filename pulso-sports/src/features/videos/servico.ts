import "server-only";
import { sql } from "@/lib/banco";
import { videos } from "./dados";
import type { Video } from "./tipos";

export async function listarVideos(): Promise<Video[]> {
  if (!sql) return [...videos].sort((a, b) => b.data.localeCompare(a.data));
  return sql<Video[]>`
    select id::text as id, titulo, tipo, sinopse, imagem, alt, url, data::text as data
    from videos where publicado order by data desc, id desc`;
}
