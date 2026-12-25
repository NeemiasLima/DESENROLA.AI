import "server-only";
import sharp from "sharp";
import { exigirBanco } from "@/lib/banco";

const MAXIMO = 4 * 1024 * 1024;

/**
 * Confere, reduz e regrava a imagem em WebP. Regravar descarta metadados e
 * qualquer conteúdo que não seja imagem. Devolve o endereço no site.
 */
export async function guardarImagem(arquivo: File): Promise<{ url: string } | { erro: string }> {
  if (arquivo.size > MAXIMO) return { erro: "A imagem passa de 4 MB. Reduza e tente de novo." };
  let dados: Buffer;
  try {
    const entrada = sharp(Buffer.from(await arquivo.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await entrada.metadata();
    if (!["jpeg", "png", "webp", "heif"].includes(format ?? "")) return { erro: "Use JPG, PNG, WebP ou AVIF." };
    dados = await entrada.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    return { erro: "Não foi possível ler a imagem. Use JPG, PNG, WebP ou AVIF." };
  }
  const sql = exigirBanco();
  const [{ id }] = await sql<{ id: string }[]>`insert into arquivos (tipo, dados) values ('image/webp', ${dados}) returning id`;
  return { url: `/midia/${id}` };
}
