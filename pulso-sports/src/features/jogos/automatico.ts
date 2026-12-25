import "server-only";
import { unstable_cache } from "next/cache";
import { emLotes } from "@/lib/listas";
import { LIGAS, lerPlacares, type PartidaLida } from "./espn";
import type { Jogo, RegistroDeJogo } from "./tipos";

const DIA = 86_400_000;
/** Primeiro mês em que o site passa a procurar jogos que não estão nas tabelas gravadas. */
const COMECO = "202612";
const mesDe = (instante: number) => new Date(instante).toISOString().slice(0, 7).replace("-", "");

/** Meses em que cada liga joga, para não perguntar à toa. */
const DE_AGOSTO_A_MAIO = [8, 9, 10, 11, 12, 1, 2, 3, 4, 5];
const MESES: Record<string, number[]> = {
  "Premier League": DE_AGOSTO_A_MAIO,
  LaLiga: DE_AGOSTO_A_MAIO,
  "Champions League": [9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
  NBA: [10, 11, 12, 1, 2, 3, 4, 5, 6],
  "Brasileirão": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  "Copa Feminina 2027": [6, 7],
};
const DOS_ESTADUAIS = [1, 2, 3, 4];

/** Mês passado quase não muda: vale um dia. O atual e o próximo valem dez minutos. */
const lerMesPassado = unstable_cache((c: string, m: string) => lerPlacares(c, m), ["placares-mes-passado-2"], { revalidate: 86_400 });
const lerMesAtual = unstable_cache((c: string, m: string) => lerPlacares(c, m), ["placares-mes-atual-2"], { revalidate: 600 });

const chave = (competicao: string, casa: string, fora: string) => `${competicao}|${casa}|${fora}`;
const nomeOficial = (t: Jogo["casa"]) => t.oficial ?? t.nome;

function mesesParaLer(jogos: Jogo[], agora: number): string[] {
  const pedidos = new Set<string>();
  for (const j of jogos) {
    if (!j.placar && LIGAS[j.competicao] && j.inicio < agora) pedidos.add(`${j.competicao}|${mesDe(j.inicio)}`);
  }
  const hoje = new Date(agora);
  for (let i = -11; i <= 1; i++) {
    const data = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + i, 1));
    const mes = mesDe(data.getTime());
    if (mes < COMECO) continue;
    for (const liga of Object.keys(LIGAS)) {
      if ((MESES[liga] ?? DOS_ESTADUAIS).includes(data.getUTCMonth() + 1)) pedidos.add(`${liga}|${mes}`);
    }
  }
  return [...pedidos];
}

/** Quanto a data pode ter mudado: a NBA repete o mesmo mando várias vezes no ano. */
const folga = (j: Jogo) => (j.placar || j.competicao === "NBA" ? 4 : 150) * DIA;

/** Liga cada partida lida ao jogo gravado mais próximo com o mesmo mando. */
function casar(jogos: Jogo[], lidas: PartidaLida[]) {
  const porMando = new Map<string, PartidaLida[]>();
  for (const l of lidas) {
    const k = chave(l.competicao, l.casa, l.fora);
    porMando.set(k, [...(porMando.get(k) ?? []), l]);
  }
  const pares = jogos.flatMap((j) =>
    (porMando.get(chave(j.competicao, nomeOficial(j.casa), nomeOficial(j.fora))) ?? [])
      .map((l) => ({ j, l, distancia: Math.abs(l.inicio - j.inicio) }))
      .filter((p) => p.distancia < folga(j)),
  );
  const doJogo = new Map<Jogo, PartidaLida>();
  const usadas = new Set<PartidaLida>();
  for (const { j, l } of pares.sort((a, b) => a.distancia - b.distancia)) {
    if (doJogo.has(j) || usadas.has(l)) continue;
    doJogo.set(j, l);
    usadas.add(l);
  }
  return { doJogo, novas: lidas.filter((l) => !usadas.has(l) && l.estado !== "outro") };
}

/**
 * Mantém a tabela gravada em dia: placar de jogo encerrado, data remarcada,
 * hora definida e jogo novo, como o mata-mata e a temporada seguinte.
 */
export async function completarComResultados(jogos: Jogo[], criar: (r: RegistroDeJogo) => Jogo): Promise<Jogo[]> {
  const agora = Date.now();
  const atual = mesDe(agora);
  const listas = await emLotes(mesesParaLer(jogos, agora), 6, async (p) => {
    const [competicao, mes] = p.split("|");
    return (mes < atual ? lerMesPassado : lerMesAtual)(competicao, mes).catch(() => []);
  });
  const lidas = listas.flat();
  if (lidas.length === 0) return jogos;

  const { doJogo, novas } = casar(jogos, lidas);
  const emDia = jogos.map((j): Jogo => {
    const l = doJogo.get(j);
    if (!l || j.placar || l.estado === "outro") return j;
    const comData = l.horaCerta || !j.aDefinir ? { ...j, inicio: l.inicio, aDefinir: undefined, ate: undefined } : j;
    return l.estado === "fim" ? { ...comData, placar: l.placar } : comData;
  });
  const acrescentados = novas
    .filter((l) => mesDe(l.inicio) >= COMECO)
    .map((l) => criar({
      competicao: l.competicao,
      inicio: new Date(l.inicio).toISOString(),
      a_definir: !l.horaCerta || undefined,
      casa: l.casa,
      fora: l.fora,
      selo: l.fase,
      placar: l.estado === "fim" ? l.placar : undefined,
    }));
  return [...emDia, ...acrescentados].sort((a, b) => a.inicio - b.inicio);
}
