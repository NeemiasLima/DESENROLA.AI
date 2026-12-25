import type { Camisa, Time } from "./tipos";

const t = (
  nome: string,
  cor: string,
  tipo: Camisa["tipo"],
  base: string,
  detalhe: string,
  estadio?: string,
): Time => ({ nome, cor, camisa: { tipo, base, detalhe }, estadio });

/**
 * Times reais, pelas chaves usadas em openfootball.
 * O site desenha a camisa de cada um: os escudos oficiais são marcas
 * registradas e só podem entrar com autorização dos clubes.
 */
export const TIMES: Record<string, Time> = {
  // Premier League 2026/27
  "AFC Bournemouth": t("Bournemouth", "#8f0b0f", "listras", "#b50e12", "#0b0b0b", "Vitality Stadium"),
  "Arsenal FC": t("Arsenal", "#b80612", "mangas", "#db0007", "#ffffff", "Emirates Stadium"),
  "Aston Villa FC": t("Aston Villa", "#670e36", "mangas", "#670e36", "#95bfe5", "Villa Park"),
  "Brentford FC": t("Brentford", "#a5060d", "listras", "#d20000", "#ffffff", "Gtech Community Stadium"),
  "Brighton & Hove Albion FC": t("Brighton", "#0057b8", "listras", "#0057b8", "#ffffff", "Amex Stadium"),
  "Chelsea FC": t("Chelsea", "#034694", "lisa", "#034694", "#ffffff", "Stamford Bridge"),
  "Coventry City FC": t("Coventry", "#1b7fa3", "lisa", "#59cbe8", "#0b2a4a", "Coventry Building Society Arena"),
  "Crystal Palace FC": t("Crystal Palace", "#1b458f", "metades", "#1b458f", "#c4122e", "Selhurst Park"),
  "Everton FC": t("Everton", "#003399", "lisa", "#003399", "#ffffff", "Hill Dickinson Stadium"),
  "Fulham FC": t("Fulham", "#3a3a3a", "lisa", "#ffffff", "#0b0b0b", "Craven Cottage"),
  "Hull City AFC": t("Hull City", "#a35c00", "listras", "#f5971d", "#0b0b0b", "MKM Stadium"),
  "Ipswich Town FC": t("Ipswich", "#1f4e9e", "mangas", "#1f4e9e", "#ffffff", "Portman Road"),
  "Leeds United FC": t("Leeds", "#1d428a", "lisa", "#ffffff", "#1d428a", "Elland Road"),
  "Liverpool FC": t("Liverpool", "#b00d27", "lisa", "#c8102e", "#ffffff", "Anfield"),
  "Manchester City FC": t("Man. City", "#2b76ad", "lisa", "#6cabdd", "#ffffff", "Etihad Stadium"),
  "Manchester United FC": t("Man. United", "#a8170f", "lisa", "#da291c", "#0b0b0b", "Old Trafford"),
  "Newcastle United FC": t("Newcastle", "#333333", "listras", "#0b0b0b", "#ffffff", "St James' Park"),
  "Nottingham Forest FC": t("Nottm. Forest", "#a30b0b", "lisa", "#dd0000", "#ffffff", "City Ground"),
  "Sunderland AFC": t("Sunderland", "#b30f20", "listras", "#eb172b", "#ffffff", "Stadium of Light"),
  "Tottenham Hotspur FC": t("Tottenham", "#132257", "lisa", "#ffffff", "#132257", "Tottenham Hotspur Stadium"),

  // LaLiga 2026/27
  "Rayo Vallecano de Madrid": t("Rayo Vallecano", "#a5151c", "transversal", "#ffffff", "#e53027", "Vallecas"),
  "Club Atlético de Madrid": t("Atlético de Madrid", "#a81421", "listras", "#cb3524", "#ffffff"),
  "Levante UD": t("Levante", "#1c3f8f", "listras", "#1c3f8f", "#9e1b32", "Ciutat de València"),
  "Valencia CF": t("Valencia", "#3a3a3a", "lisa", "#ffffff", "#0b0b0b", "Mestalla"),
  "Real Sociedad de Fútbol": t("Real Sociedad", "#0f4fa8", "listras", "#0067b1", "#ffffff", "Anoeta"),
  "CA Osasuna": t("Osasuna", "#8f1016", "lisa", "#d91a21", "#0a346f", "El Sadar"),
  "RCD Espanyol de Barcelona": t("Espanyol", "#0a67a8", "listras", "#007fc8", "#ffffff", "RCDE Stadium"),
  "FC Barcelona": t("Barcelona", "#7d1140", "listras", "#004d98", "#a50044", "Camp Nou"),
  "Villarreal CF": t("Villarreal", "#9c8300", "lisa", "#ffe100", "#005187", "La Cerámica"),
  "Sevilla FC": t("Sevilla", "#a01020", "lisa", "#ffffff", "#d4021d", "Sánchez-Pizjuán"),
  "Real Madrid CF": t("Real Madrid", "#4a4568", "lisa", "#ffffff", "#b89a4a", "Santiago Bernabéu"),
  "Getafe CF": t("Getafe", "#0b4d94", "lisa", "#005999", "#ffffff", "Coliseum"),
  "Málaga CF": t("Málaga", "#2f7fb8", "listras", "#5aa9dc", "#ffffff", "La Rosaleda"),
  "Elche CF": t("Elche", "#0c6b3c", "lisa", "#ffffff", "#0c7a3f", "Martínez Valero"),
  "Real Racing Club de Santander": t("Racing", "#0d6b3f", "lisa", "#ffffff", "#0d8a4c", "El Sardinero"),
  "Athletic Club": t("Athletic Bilbao", "#a81421", "listras", "#ee2523", "#ffffff", "San Mamés"),
  "Real Betis Balompié": t("Betis", "#0a7a45", "listras", "#0bb363", "#ffffff", "La Cartuja"),
  "Deportivo Alavés": t("Alavés", "#0a4da0", "listras", "#0761af", "#ffffff", "Mendizorroza"),
  "RC Celta de Vigo": t("Celta", "#3a7cae", "lisa", "#8ac3ee", "#e5254e", "Balaídos"),
  "RC Deportivo La Coruña": t("Deportivo La Coruña", "#10559e", "listras", "#1a6fc4", "#ffffff", "Riazor"),

  // NBA
  "New York Knicks": t("New York Knicks", "#00539b", "regata", "#006bb6", "#f58426", "Madison Square Garden"),
  "San Antonio Spurs": t("San Antonio Spurs", "#3b3f43", "regata", "#0b0b0b", "#c4ced4", "Frost Bank Center"),
  "Boston Celtics": t("Boston Celtics", "#00652b", "regata", "#007a33", "#ffffff", "TD Garden"),
  "Miami Heat": t("Miami Heat", "#8a0a2c", "regata", "#98002e", "#f9a01b", "Kaseya Center"),
  "Los Angeles Lakers": t("Los Angeles Lakers", "#552583", "regata", "#fdb927", "#552583", "Crypto.com Arena"),
  "Philadelphia 76ers": t("Philadelphia 76ers", "#005a9c", "regata", "#006bb6", "#ed174c", "Xfinity Mobile Arena"),
  "Minnesota Timberwolves": t("Minnesota Timberwolves", "#174069", "regata", "#0c2340", "#78be20", "Target Center"),
  "Oklahoma City Thunder": t("Oklahoma City Thunder", "#0077bd", "regata", "#007ac1", "#ef3b24", "Paycom Center"),
  "Golden State Warriors": t("Golden State Warriors", "#1d428a", "regata", "#1d428a", "#ffc72c", "Chase Center"),
  "Denver Nuggets": t("Denver Nuggets", "#1a3a66", "regata", "#0e2240", "#fec524", "Ball Arena"),

  // Copinha
  Corinthians: t("Corinthians", "#2b2b2b", "lisa", "#ffffff", "#0b0b0b"),
  Santos: t("Santos", "#3a3a3a", "lisa", "#ffffff", "#0b0b0b"),
  "Cerrado-GO": t("Cerrado-GO", "#4a4a4a", "lisa", "#8a8a8a", "#ffffff"),
  "Olímpica de Itabaiana-SE": t("Olímpica-SE", "#4a4a4a", "lisa", "#8a8a8a", "#ffffff"),
};
