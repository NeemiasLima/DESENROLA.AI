import { cadastro, complementos, DIREITOS } from "./cadastro";
import calendario from "./calendario.json";
import { FOTOS_DE_ESTADIO } from "./fotos";
import { TIMES } from "./times";
import type { Jogo, RegistroDeJogo, Situacao } from "./tipos";

const DURACAO_MIN: Record<string, number> = { NBA: 150 };

const COMPETICOES_NO_TRANSFERMARKT: Record<string, string> = {
  "Premier League": "https://www.transfermarkt.com.br/premier-league/startseite/wettbewerb/GB1",
  LaLiga: "https://www.transfermarkt.com.br/laliga/startseite/wettbewerb/ES1",
};

const noTransfermarkt = (nome: string) =>
  `https://www.transfermarkt.com.br/schnellsuche/ergebnis/schnellsuche?query=${encodeURIComponent(nome)}`;

function linksDe(registro: RegistroDeJogo) {
  if (registro.competicao === "NBA") return [{ nome: "Estatísticas em nba.com", url: "https://www.nba.com/stats" }];
  if (registro.competicao === "Copinha") return [];
  return [
    { nome: `${TIMES[registro.casa].nome} no Transfermarkt`, url: noTransfermarkt(registro.casa) },
    { nome: `${TIMES[registro.fora].nome} no Transfermarkt`, url: noTransfermarkt(registro.fora) },
    { nome: `${registro.competicao} no Transfermarkt`, url: COMPETICOES_NO_TRANSFERMARKT[registro.competicao] },
  ];
}

/** Junta a tabela aberta com o cadastro manual, sem repetir partidas. */
export async function listarJogos(): Promise<Jogo[]> {
  const chave = (j: RegistroDeJogo) => `${j.casa}|${j.inicio.slice(0, 10)}`;
  const porChave = new Map<string, RegistroDeJogo>();
  for (const j of [...(calendario.jogos as RegistroDeJogo[]), ...cadastro]) {
    if (TIMES[j.casa] && TIMES[j.fora]) porChave.set(chave(j), { ...j, ...complementos[chave(j)] });
  }
  return [...porChave.entries()]
    .map(([id, j]) => ({
      id,
      competicao: j.competicao,
      rodada: j.rodada,
      inicio: Date.parse(j.inicio),
      casa: TIMES[j.casa],
      fora: TIMES[j.fora],
      local: j.local ?? TIMES[j.casa].estadio,
      transmissao: j.transmissao ?? DIREITOS[j.competicao],
      destaque: j.destaque,
      placar: j.placar,
      selo: j.selo,
      fotoCasa: FOTOS_DE_ESTADIO[j.casa],
      fotoFora: FOTOS_DE_ESTADIO[j.fora],
      links: linksDe(j),
    }))
    .sort((a, b) => a.inicio - b.inicio);
}

export function situacaoDe(jogo: Jogo, agora: number): Situacao {
  if (jogo.placar) return "encerrado";
  if (agora < jogo.inicio) return "agendado";
  return agora < jogo.inicio + (DURACAO_MIN[jogo.competicao] ?? 115) * 60_000 ? "em andamento" : "encerrado";
}

/** O próximo jogo com destaque editorial; na falta dele, o próximo da lista. */
export function proximoJogo(jogos: Jogo[], agora: number): Jogo | undefined {
  const abertos = jogos.filter((j) => situacaoDe(j, agora) !== "encerrado");
  const limite = (abertos[0]?.inicio ?? 0) + 6 * 3_600_000;
  return abertos.find((j) => j.destaque && j.inicio <= limite) ?? abertos[0];
}
