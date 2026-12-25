import type { Jogo, Situacao } from "./tipos";

const DURACAO_MIN: Record<string, number> = { Basquete: 150, "Vôlei": 150 };

export function situacaoDe(jogo: Jogo, agora: number): Situacao {
  if (jogo.placar) return "encerrado";
  if (agora < jogo.inicio) return "agendado";
  return agora < jogo.inicio + (DURACAO_MIN[jogo.modalidade.split(" ")[0]] ?? 115) * 60_000 ? "em andamento" : "encerrado";
}

/** O próximo jogo com destaque editorial; na falta dele, o próximo da lista. */
export function proximoJogo(jogos: Jogo[], agora: number): Jogo | undefined {
  const abertos = jogos.filter((j) => situacaoDe(j, agora) !== "encerrado");
  const limite = (abertos[0]?.inicio ?? 0) + 6 * 3_600_000;
  return abertos.find((j) => j.destaque && j.inicio <= limite) ?? abertos[0];
}
