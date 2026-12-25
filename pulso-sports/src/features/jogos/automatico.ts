import "server-only";
import { unstable_cache } from "next/cache";
import { LIGAS, lerPlacares, type PartidaLida } from "./espn";
import type { Jogo } from "./tipos";

const DIA = 86_400_000;
const mesDe = (instante: number) => new Date(instante).toISOString().slice(0, 7).replace("-", "");

/** Mês passado quase não muda: vale um dia. O atual e o próximo valem dez minutos. */
const lerMesPassado = unstable_cache((c: string, m: string) => lerPlacares(c, m), ["placares-mes-passado"], { revalidate: 86_400 });
const lerMesAtual = unstable_cache((c: string, m: string) => lerPlacares(c, m), ["placares-mes-atual"], { revalidate: 600 });

const chave = (competicao: string, casa: string, fora: string) => `${competicao}|${casa}|${fora}`;
const nomeOficial = (t: Jogo["casa"]) => t.oficial ?? t.nome;

/** Completa o que falta na tabela gravada: placar de jogo encerrado e hora de jogo por definir. */
export async function completarComResultados(jogos: Jogo[]): Promise<Jogo[]> {
  const agora = Date.now();
  const atual = mesDe(agora);
  const pedidos = new Set<string>();
  for (const j of jogos) {
    if (j.placar || !LIGAS[j.competicao]) continue;
    if (j.inicio < agora || (j.aDefinir && j.inicio < agora + 35 * DIA)) pedidos.add(`${j.competicao}|${mesDe(j.inicio)}`);
  }
  if (pedidos.size === 0) return jogos;

  const lidas = new Map<string, PartidaLida[]>();
  await Promise.all(
    [...pedidos].map(async (p) => {
      const [competicao, mes] = p.split("|");
      for (const l of await (mes < atual ? lerMesPassado : lerMesAtual)(competicao, mes)) {
        const k = chave(competicao, l.casa, l.fora);
        lidas.set(k, [...(lidas.get(k) ?? []), l]);
      }
    }),
  );

  return jogos.map((j) => {
    if (j.placar) return j;
    const lida = lidas.get(chave(j.competicao, nomeOficial(j.casa), nomeOficial(j.fora)))?.find((l) => Math.abs(l.inicio - j.inicio) < 5 * DIA);
    if (!lida) return j;
    if (lida.estado === "fim") return { ...j, inicio: lida.inicio, aDefinir: undefined, ate: undefined, placar: lida.placar };
    if (j.aDefinir && lida.horaCerta && lida.estado !== "outro") return { ...j, inicio: lida.inicio, aDefinir: undefined, ate: undefined };
    return j;
  });
}
