import type { RegistroDeJogo } from "./tipos";

const SUPERLIGA = { competicao: "Superliga", rodada: 12 };

/**
 * Jogos reais fora das tabelas automáticas, conferidos em 25/12/2026:
 * Superliga (Web Vôlei e Gazeta Esportiva) e Copinha (Gazeta Esportiva e Revista Oeste).
 */
export const cadastro: RegistroDeJogo[] = [
  { ...SUPERLIGA, inicio: "2027-01-11T21:30:00Z", casa: "Vôlei Renata", fora: "Norde", local: "Ginásio do Taquaral, Campinas", transmissao: "sportv2" },
  { ...SUPERLIGA, inicio: "2027-01-11T21:30:00Z", casa: "Sada Cruzeiro", fora: "Montes Claros", transmissao: "GE TV" },
  { ...SUPERLIGA, inicio: "2027-01-12T00:00:00Z", casa: "Monte Carmelo", fora: "Guarulhos", transmissao: "sportv2" },
  { ...SUPERLIGA, inicio: "2027-01-12T21:30:00Z", casa: "Sesi Bauru", fora: "Itambé Minas", local: "Bauru (SP)", transmissao: "sportv2" },
  { ...SUPERLIGA, inicio: "2027-01-13T00:00:00Z", casa: "Goiás Vôlei", fora: "Suzano", transmissao: "sportv2" },
  { ...SUPERLIGA, inicio: "2027-01-14T21:30:00Z", casa: "São José", fora: "Praia", transmissao: "GE TV" },

  { competicao: "Copinha", inicio: "2027-01-03T14:00:00Z", casa: "Corinthians", fora: "Cerrado-GO", local: "Estádio Walter Ribeiro, Sorocaba", transmissao: "Record" },
  { competicao: "Copinha", inicio: "2027-01-03T22:00:00Z", casa: "Santos", fora: "Olímpica de Itabaiana-SE", local: "Araras (SP)", transmissao: "CazéTV" },
];

const NATAL = { transmissao: "ESPN e Disney+" };

/** Complementos dos jogos que vêm das tabelas: chave "casa|dia UTC". */
export const complementos: Record<string, Pick<RegistroDeJogo, "transmissao" | "destaque" | "selo">> = {
  "New York Knicks|2026-12-25": { ...NATAL, selo: "Reencontro da final", destaque: "Reencontro da final de 2026, vencida pelos Knicks por 4 a 1." },
  "Boston Celtics|2026-12-25": NATAL,
  "Los Angeles Lakers|2026-12-25": { ...NATAL, selo: "LeBron em LA", destaque: "LeBron James volta a Los Angeles, agora pelos 76ers." },
  "Minnesota Timberwolves|2026-12-26": NATAL,
  "Golden State Warriors|2026-12-26": NATAL,

  "Everton FC|2026-12-26": { transmissao: "Disney+ e YouTube da ESPN Brasil", selo: "De graça", destaque: "Transmissão gratuita no YouTube." },
  "Newcastle United FC|2026-12-26": { destaque: "Último jogo do Boxing Day. O City é vice-líder, a seis pontos do Arsenal." },
  "Crystal Palace FC|2026-12-27": { selo: "Líder em campo", destaque: "O Arsenal lidera com 37 pontos em 16 jogos." },
  "Manchester United FC|2026-12-27": { destaque: "O United de Mauricio Pochettino passou o Natal na lanterna, com 11 pontos." },

  "Levante UD|2027-01-02": { selo: "Dérbi", destaque: "Dérbi de Valência." },
  "RCD Espanyol de Barcelona|2027-01-02": { selo: "Dérbi", destaque: "Dérbi da Catalunha. O Barcelona lidera com 51 pontos." },
  "RC Celta de Vigo|2027-01-03": { selo: "Dérbi", destaque: "Dérbi da Galícia." },
};

/** Quem detém os direitos no Brasil quando o canal do jogo não foi divulgado. */
export const DIREITOS: Record<string, string> = { "Premier League": "ESPN e Disney+" };
