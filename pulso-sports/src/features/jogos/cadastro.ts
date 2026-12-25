import type { RegistroDeJogo } from "./tipos";

const NBA = { competicao: "NBA", transmissao: "ESPN e Disney+" };

/**
 * Jogos reais que a base aberta ainda não traz com horário.
 * Conferidos em 25/12/2026: NBA (nba.com e imprensa brasileira),
 * LaLiga (COPE e Eurosport) e Copinha (Gazeta Esportiva e Revista Oeste).
 */
export const cadastro: RegistroDeJogo[] = [
  { ...NBA, inicio: "2026-12-25T17:00:00Z", casa: "New York Knicks", fora: "San Antonio Spurs", selo: "Reencontro da final", destaque: "Reencontro da final de 2026, vencida pelos Knicks por 4 a 1." },
  { ...NBA, inicio: "2026-12-25T19:30:00Z", casa: "Boston Celtics", fora: "Miami Heat" },
  { ...NBA, inicio: "2026-12-25T22:00:00Z", casa: "Los Angeles Lakers", fora: "Philadelphia 76ers", selo: "LeBron em LA", destaque: "LeBron James volta a Los Angeles, agora pelos 76ers." },
  { ...NBA, inicio: "2026-12-26T01:00:00Z", casa: "Minnesota Timberwolves", fora: "Oklahoma City Thunder" },
  { ...NBA, inicio: "2026-12-26T03:30:00Z", casa: "Golden State Warriors", fora: "Denver Nuggets" },

  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-02T13:00:00Z", casa: "Rayo Vallecano de Madrid", fora: "Club Atlético de Madrid" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-02T15:15:00Z", casa: "Levante UD", fora: "Valencia CF", selo: "Dérbi", destaque: "Dérbi de Valência." },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-02T17:30:00Z", casa: "Real Sociedad de Fútbol", fora: "CA Osasuna" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-02T20:00:00Z", casa: "RCD Espanyol de Barcelona", fora: "FC Barcelona", selo: "Dérbi", destaque: "Dérbi da Catalunha. O Barcelona lidera com 51 pontos." },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-03T13:00:00Z", casa: "Villarreal CF", fora: "Sevilla FC" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-03T15:15:00Z", casa: "Real Madrid CF", fora: "Getafe CF" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-03T17:30:00Z", casa: "Málaga CF", fora: "Elche CF" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-03T17:30:00Z", casa: "Real Racing Club de Santander", fora: "Athletic Club" },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-03T20:00:00Z", casa: "RC Celta de Vigo", fora: "RC Deportivo La Coruña", selo: "Dérbi", destaque: "Dérbi da Galícia." },
  { competicao: "LaLiga", rodada: 18, inicio: "2027-01-04T20:00:00Z", casa: "Real Betis Balompié", fora: "Deportivo Alavés" },

  { competicao: "Copinha", inicio: "2027-01-03T14:00:00Z", casa: "Corinthians", fora: "Cerrado-GO", local: "Estádio Walter Ribeiro, Sorocaba", transmissao: "Record" },
  { competicao: "Copinha", inicio: "2027-01-03T22:00:00Z", casa: "Santos", fora: "Olímpica de Itabaiana-SE", local: "Araras (SP)", transmissao: "CazéTV" },
];

/** Complementos dos jogos que vêm da base aberta: chave "casa|dia UTC". */
export const complementos: Record<string, Pick<RegistroDeJogo, "transmissao" | "destaque" | "selo">> = {
  "Everton FC|2026-12-26": { transmissao: "Disney+ e YouTube da ESPN Brasil", selo: "De graça", destaque: "Transmissão gratuita no YouTube." },
  "Newcastle United FC|2026-12-26": { destaque: "Último jogo do Boxing Day. O City é vice-líder, a seis pontos do Arsenal." },
  "Crystal Palace FC|2026-12-27": { selo: "Líder em campo", destaque: "O Arsenal lidera com 37 pontos em 16 jogos." },
  "Manchester United FC|2026-12-27": { destaque: "O United de Mauricio Pochettino passou o Natal na lanterna, com 11 pontos." },
};

/** Quem detém os direitos no Brasil quando o canal do jogo não foi divulgado. */
export const DIREITOS: Record<string, string> = { "Premier League": "ESPN e Disney+" };
