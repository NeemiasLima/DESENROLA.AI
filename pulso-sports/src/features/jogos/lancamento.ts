import { cadastro, complementos, resultados } from "./cadastro";
import calendario from "./calendario.json";
import type { RegistroDeJogo } from "./tipos";

/** Identidade de um jogo de liga: não muda quando a data é remarcada. */
export const chaveDoJogo = (j: RegistroDeJogo) =>
  j.rodada ? `${j.competicao}|${j.rodada}|${j.casa}` : `${j.competicao}|${j.casa}|${j.inicio.slice(0, 10)}`;

/** Conteúdo de lançamento: tabela aberta, cadastro manual e resultados. */
export function jogosDeLancamento(): RegistroDeJogo[] {
  const porChave = new Map<string, RegistroDeJogo>();
  for (const j of [...(calendario.jogos as RegistroDeJogo[]), ...cadastro, ...resultados]) {
    porChave.set(chaveDoJogo(j), { ...j, ...complementos[`${j.casa}|${j.inicio.slice(0, 10)}`] });
  }
  return [...porChave.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
}
