import type { RegistroDeJogo } from "./tipos";

const NATAL = { transmissao: "ESPN e Disney+" };

/** Complementos dos jogos que vêm das tabelas: chave "casa|dia UTC". */
export const complementos: Record<string, Pick<RegistroDeJogo, "transmissao" | "destaque" | "selo" | "local">> = {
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

  // Canais da Superliga (Web Vôlei e Gazeta Esportiva) e da Copinha (Gazeta Esportiva e Revista Oeste)
  "Vôlei Renata|2027-01-11": { transmissao: "sportv2", local: "Ginásio do Taquaral, Campinas" },
  "Sada Cruzeiro|2027-01-11": { transmissao: "GE TV" },
  "Monte Carmelo|2027-01-12": { transmissao: "sportv2" },
  "Sesi Bauru|2027-01-12": { transmissao: "sportv2", local: "Bauru (SP)" },
  "Goiás Vôlei|2027-01-13": { transmissao: "sportv2" },
  "São José|2027-01-14": { transmissao: "GE TV" },
  "Corinthians|2027-01-03": { transmissao: "Record", local: "Estádio Walter Ribeiro, Sorocaba" },
  "Santos|2027-01-03": { transmissao: "CazéTV" },
};

/** Quem detém os direitos no Brasil quando o canal do jogo não foi divulgado. */
export const DIREITOS: Record<string, string> = { "Premier League": "ESPN e Disney+" };
