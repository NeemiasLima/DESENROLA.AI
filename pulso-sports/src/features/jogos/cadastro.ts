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

/**
 * Resultados da última rodada de cada liga, conferidos em 25/12/2026.
 * O horário não foi divulgado pelas fontes, então a tela mostra só a data.
 */
const r = (competicao: string, rodada: number, dia: string, casa: string, g1: number, g2: number, fora: string): RegistroDeJogo => ({
  competicao, rodada, inicio: `${dia}T15:00:00Z`, casa, fora, placar: [g1, g2],
});
export const resultados: RegistroDeJogo[] = [
  r("Premier League", 16, "2026-12-19", "Leeds United FC", 3, 0, "Fulham FC"),
  r("Premier League", 16, "2026-12-19", "Brentford FC", 1, 4, "Newcastle United FC"),
  r("Premier League", 16, "2026-12-19", "AFC Bournemouth", 1, 1, "Coventry City FC"),
  r("Premier League", 16, "2026-12-19", "Manchester City FC", 2, 1, "Hull City AFC"),
  r("Premier League", 16, "2026-12-19", "Liverpool FC", 2, 1, "Tottenham Hotspur FC"),
  r("Premier League", 16, "2026-12-20", "Brighton & Hove Albion FC", 4, 0, "Ipswich Town FC"),
  r("Premier League", 16, "2026-12-20", "Nottingham Forest FC", 2, 1, "Everton FC"),
  r("Premier League", 16, "2026-12-20", "Sunderland AFC", 2, 2, "Crystal Palace FC"),
  r("Premier League", 16, "2026-12-20", "Arsenal FC", 3, 2, "Manchester United FC"),
  r("Premier League", 16, "2026-12-21", "Chelsea FC", 0, 2, "Aston Villa FC"),
  r("LaLiga", 17, "2026-12-19", "FC Barcelona", 3, 0, "Real Sociedad de Fútbol"),
  r("LaLiga", 17, "2026-12-19", "Valencia CF", 0, 2, "RCD Espanyol de Barcelona"),
  r("LaLiga", 17, "2026-12-20", "RC Deportivo La Coruña", 0, 3, "Real Madrid CF"),
  r("LaLiga", 17, "2026-12-20", "RC Celta de Vigo", 0, 2, "Club Atlético de Madrid"),
  r("LaLiga", 17, "2026-12-21", "Athletic Club", 2, 1, "Real Betis Balompié"),
];
