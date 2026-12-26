import { emBrasilia, horaEmBrasilia, intervaloDeDias, rotuloDoDia } from "@/lib/tempo";
import type { Jogo, Situacao } from "./tipos";

const DURACAO_MIN: Record<string, number> = { Basquete: 150, "Vôlei": 150, "Futebol americano": 200, "Hóquei": 160 };

export function situacaoDe(jogo: Jogo, agora: number): Situacao {
  if (jogo.placar) return "encerrado";
  if (jogo.vivo) return "em andamento";
  if (jogo.aDefinir) {
    // Sem hora marcada, o jogo só passa quando acaba o último dia possível.
    const fim = jogo.ate ? Date.parse(`${jogo.ate}T12:00:00Z`) : jogo.inicio;
    return agora < fim + 15 * 3_600_000 ? "agendado" : "encerrado";
  }
  if (agora < jogo.inicio) return "agendado";
  return agora < jogo.inicio + (DURACAO_MIN[jogo.modalidade] ?? DURACAO_MIN[jogo.modalidade.split(" ")[0]] ?? 115) * 60_000 ? "em andamento" : "encerrado";
}

/** O jogo que está rolando; depois, o próximo com destaque editorial ou o próximo da lista. */
export function proximoJogo(jogos: Jogo[], agora: number): Jogo | undefined {
  const abertos = jogos.filter((j) => !j.extra && !j.aDefinir && situacaoDe(j, agora) !== "encerrado");
  const limite = (abertos[0]?.inicio ?? 0) + 6 * 3_600_000;
  return abertos.find((j) => j.vivo) ?? abertos.find((j) => j.destaque && j.inicio <= limite) ?? abertos[0];
}

/** Agrupa pelo dia de Brasília, na ordem em que os jogos chegam. */
export function porDiaDe(jogos: Jogo[]): Map<number, Jogo[]> {
  const mapa = new Map<number, Jogo[]>();
  for (const j of jogos) {
    const { dia } = emBrasilia(j.inicio);
    const lista = mapa.get(dia);
    if (lista) lista.push(j);
    else mapa.set(dia, [j]);
  }
  return mapa;
}

/** Dia e hora por extenso, ou a data prevista quando a hora ainda não saiu. */
export function quandoAcontece(jogo: Jogo): string {
  const { dia } = emBrasilia(jogo.inicio);
  if (!jogo.aDefinir) return `${rotuloDoDia(dia, -1).completo}, ${horaEmBrasilia(jogo.inicio)}`;
  const ate = jogo.ate ? Date.parse(`${jogo.ate}T00:00:00Z`) / 86_400_000 : dia;
  return `Previsto para ${intervaloDeDias(dia, ate)}, hora a definir`;
}
