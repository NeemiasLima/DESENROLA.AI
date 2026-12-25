import { jogos } from "./dados";
import type { Jogo, Situacao } from "./tipos";
import { paraMinutos } from "@/lib/tempo";

/** Troque por uma API esportiva licenciada para exibir partidas reais. */
export async function listarJogos(): Promise<Jogo[]> {
  return jogos;
}

export function situacaoDe(jogo: Jogo, minutosAgora: number): Situacao {
  if (jogo.emDias > 0) return "agendado";
  const inicio = paraMinutos(jogo.hora);
  if (minutosAgora < inicio) return "agendado";
  return minutosAgora < inicio + jogo.duracaoMin ? "em andamento" : "encerrado";
}
