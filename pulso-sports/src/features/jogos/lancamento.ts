import { JOGOS_DE_GRUPO, SEDES, SELECOES } from "../copa/dados";
import brasileirao from "./brasileirao-2027.json";
import { complementos } from "./cadastro";
import calendario from "./calendario.json";
import copa2026 from "./copa-2026.json";
import copinha from "./copinha-2027.json";
import estaduais from "./estaduais-2027.json";
import resultados from "./resultados-2026.json";
import superliga from "./superliga-2026-27.json";
import type { RegistroDeJogo } from "./tipos";

/** Identidade de um jogo de liga: não muda quando a data é remarcada. */
export const chaveDoJogo = (j: RegistroDeJogo) => {
  if (j.rodada) return `${j.competicao}|${j.rodada}|${j.casa}`;
  return j.numero ? `${j.competicao}|n${j.numero}` : `${j.competicao}|${j.casa}|${j.inicio.slice(0, 10)}`;
};

/** Fase de grupos da Copa Feminina, a partir da tabela da página interativa. */
const daCopa = (): RegistroDeJogo[] =>
  JOGOS_DE_GRUPO.map((j) => ({
    competicao: "Copa Feminina 2027",
    numero: j.numero,
    inicio: new Date(`${j.inicio}:00-03:00`).toISOString(),
    casa: SELECOES[j.casa].nome,
    fora: SELECOES[j.fora].nome,
    local: `${SEDES[j.sede].estadio}, ${SEDES[j.sede].cidade}`,
  }));

const de = (competicao: string, jogos: Omit<RegistroDeJogo, "competicao">[]): RegistroDeJogo[] => jogos.map((j) => ({ competicao, ...j }));

/** Tabela básica da CBF: a rodada tem um intervalo de datas, ainda sem hora. */
const doBrasileirao = (): RegistroDeJogo[] =>
  brasileirao.rodadas.flatMap(({ rodada, de, ate, jogos }) =>
    jogos.map(([casa, fora]) => ({
      competicao: "Brasileirão",
      rodada,
      inicio: `${de}T12:00:00Z`,
      a_definir: true,
      ...(ate !== de && { ate }),
      casa,
      fora,
    })),
  );

/** Conteúdo de lançamento: as tabelas de todas as competições, com os complementos editoriais. */
export function jogosDeLancamento(): RegistroDeJogo[] {
  const porChave = new Map<string, RegistroDeJogo>();
  for (const j of [...(resultados.jogos as RegistroDeJogo[]), ...(estaduais.jogos as RegistroDeJogo[]), ...(calendario.jogos as RegistroDeJogo[]), ...doBrasileirao(), ...daCopa(), ...de("Copa 2026", copa2026.jogos), ...de("Superliga", superliga.jogos), ...de("Copinha", copinha.jogos)]) {
    porChave.set(chaveDoJogo(j), { ...j, ...complementos[`${j.casa}|${j.inicio.slice(0, 10)}`] });
  }
  return [...porChave.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
}
