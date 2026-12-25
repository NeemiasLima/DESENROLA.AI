import type { Jogo } from "./tipos";

const NO_TRANSFERMARKT: Record<string, string> = {
  "Premier League": "https://www.transfermarkt.com.br/premier-league/startseite/wettbewerb/GB1",
  LaLiga: "https://www.transfermarkt.com.br/laliga/startseite/wettbewerb/ES1",
  "Brasileirão": "https://www.transfermarkt.com.br/campeonato-brasileiro-serie-a/startseite/wettbewerb/BRA1",
  "Champions League": "https://www.transfermarkt.com.br/uefa-champions-league/startseite/pokalwettbewerb/CL",
};

/** Páginas de fora com mais dados do jogo. */
export function linksDe(jogo: Jogo): { nome: string; url: string }[] {
  if (jogo.competicao === "NBA") return [{ nome: "Estatísticas em nba.com", url: "https://www.nba.com/stats" }];
  const liga = NO_TRANSFERMARKT[jogo.competicao];
  if (!liga) return [];
  return [
    ...[jogo.casa, jogo.fora].map((t) => ({
      nome: `${t.nome} no Transfermarkt`,
      url: `https://www.transfermarkt.com.br/schnellsuche/ergebnis/schnellsuche?query=${encodeURIComponent(t.oficial ?? t.nome)}`,
    })),
    { nome: `${jogo.competicao} no Transfermarkt`, url: liga },
  ];
}
