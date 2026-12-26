import { EXTRAS, LIGAS, lerPlacares, type PartidaLida } from "@/features/jogos/espn";
import { listarJogos } from "@/features/jogos/servico";

export const dynamic = "force-dynamic";

const VALIDADE = 20_000;
const HORA = 3_600_000;
let guardado: { em: number; lista: Promise<PartidaLida[]> } | undefined;

/** A ESPN organiza os dias pelo horário de Nova York. */
const diaEmNovaYork = (instante: number) => new Date(instante).toLocaleDateString("en-CA", { timeZone: "America/New_York" }).replaceAll("-", "");

async function lerAgora(agora: number): Promise<PartidaLida[]> {
  // Só pergunta pelas ligas com jogo na janela. Sem jogo, nenhum pedido sai.
  const pedidos = new Set<string>();
  for (const j of await listarJogos()) {
    if (!(LIGAS[j.competicao] ?? EXTRAS[j.competicao]) || j.aDefinir || j.inicio > agora + HORA / 4 || j.inicio < agora - 5 * HORA) continue;
    pedidos.add(`${j.competicao}|${diaEmNovaYork(j.inicio)}`);
  }
  const listas = await Promise.all([...pedidos].map((p) => lerPlacares(...(p.split("|") as [string, string])).catch(() => [])));
  return listas.flat().filter((p) => p.estado === "vivo" || p.estado === "fim");
}

/** Placares em andamento e encerrados há pouco, atualizados a cada 20 segundos. */
export async function GET() {
  const agora = Date.now();
  if (!guardado || agora - guardado.em > VALIDADE) guardado = { em: agora, lista: lerAgora(agora).catch(() => []) };
  return Response.json(await guardado.lista, { headers: { "Cache-Control": "public, max-age=10, s-maxage=20, stale-while-revalidate=30" } });
}
