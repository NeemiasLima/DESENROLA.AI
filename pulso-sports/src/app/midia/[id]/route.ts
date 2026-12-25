import { sql } from "@/lib/banco";

/** Imagens enviadas pelo painel. O id muda a cada envio, então o cache é longo. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!sql || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return new Response("Não encontrada", { status: 404 });
  const [arquivo] = await sql<{ tipo: string; dados: Buffer }[]>`select tipo, dados from arquivos where id = ${id}`;
  if (!arquivo) return new Response("Não encontrada", { status: 404 });
  return new Response(new Uint8Array(arquivo.dados), {
    headers: { "Content-Type": arquivo.tipo, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
