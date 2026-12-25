import type { Time } from "./tipos";

/**
 * Times reais, pelas chaves usadas em openfootball. Os escudos são marcas
 * registradas dos clubes e aparecem só para identificar cada time.
 * Os jogadores estavam no elenco em dezembro de 2026: revise a cada janela.
 */
export const TIMES: Record<string, Time> = {
  // Premier League 2026/27
  "AFC Bournemouth": { nome: "Bournemouth", cor: "#8f0b0f", escudo: "afc-bournemouth.webp", estadio: "Vitality Stadium", jogador: { nome: "Marcus Tavernier", foto: "tavernier.webp" } },
  "Arsenal FC": { nome: "Arsenal", cor: "#b80612", escudo: "arsenal-fc.webp", estadio: "Emirates Stadium", jogador: { nome: "Bukayo Saka", foto: "saka.webp" } },
  "Aston Villa FC": { nome: "Aston Villa", cor: "#670e36", escudo: "aston-villa.webp", estadio: "Villa Park", jogador: { nome: "John McGinn", foto: "mcginn.webp" } },
  "Brentford FC": { nome: "Brentford", cor: "#a5060d", escudo: "brentford-fc.webp", estadio: "Gtech Community Stadium", jogador: { nome: "Nathan Collins", foto: "collins.webp" } },
  "Brighton & Hove Albion FC": { nome: "Brighton", cor: "#0057b8", escudo: "brighton-hove-albion.webp", estadio: "Amex Stadium", jogador: { nome: "Lewis Dunk", foto: "dunk.webp" } },
  "Chelsea FC": { nome: "Chelsea", cor: "#034694", escudo: "chelsea-fc.webp", estadio: "Stamford Bridge", jogador: { nome: "Cole Palmer", foto: "palmer.webp" } },
  "Coventry City FC": { nome: "Coventry", cor: "#1b7fa3", escudo: "coventry-city.webp", estadio: "Coventry Building Society Arena" },
  "Crystal Palace FC": { nome: "Crystal Palace", cor: "#1b458f", escudo: "crystal-palace.webp", estadio: "Selhurst Park", jogador: { nome: "Dean Henderson", foto: "henderson.webp" } },
  "Everton FC": { nome: "Everton", cor: "#003399", escudo: "everton-fc.webp", estadio: "Hill Dickinson Stadium", jogador: { nome: "Jordan Pickford", foto: "pickford.webp" } },
  "Fulham FC": { nome: "Fulham", cor: "#3a3a3a", escudo: "fulham-fc.webp", estadio: "Craven Cottage", jogador: { nome: "Bernd Leno", foto: "leno.webp" } },
  "Hull City AFC": { nome: "Hull City", cor: "#a35c00", escudo: "hull-city.webp", estadio: "MKM Stadium", jogador: { nome: "Lewie Coyle", foto: "coyle.webp" } },
  "Ipswich Town FC": { nome: "Ipswich", cor: "#1f4e9e", escudo: "ipswich-town.webp", estadio: "Portman Road", jogador: { nome: "Leif Davis", foto: "davis.webp" } },
  "Leeds United FC": { nome: "Leeds", cor: "#1d428a", escudo: "leeds-united.webp", estadio: "Elland Road", jogador: { nome: "Ethan Ampadu", foto: "ampadu.webp" } },
  "Liverpool FC": { nome: "Liverpool", cor: "#b00d27", escudo: "liverpool-fc.webp", estadio: "Anfield", jogador: { nome: "Virgil van Dijk", foto: "vandijk.webp" } },
  "Manchester City FC": { nome: "Man. City", cor: "#2b76ad", escudo: "manchester-city.webp", estadio: "Etihad Stadium", jogador: { nome: "Erling Haaland", foto: "haaland.webp" } },
  "Manchester United FC": { nome: "Man. United", cor: "#a8170f", escudo: "manchester-united.webp", estadio: "Old Trafford", jogador: { nome: "Bruno Fernandes", foto: "bruno.webp" } },
  "Newcastle United FC": { nome: "Newcastle", cor: "#333333", escudo: "newcastle-united.webp", estadio: "St James' Park", jogador: { nome: "Dan Burn", foto: "burn.webp" } },
  "Nottingham Forest FC": { nome: "Nottm. Forest", cor: "#a30b0b", escudo: "nottingham-forest.webp", estadio: "City Ground", jogador: { nome: "Morgan Gibbs-White", foto: "gibbswhite.webp" } },
  "Sunderland AFC": { nome: "Sunderland", cor: "#b30f20", escudo: "sunderland-afc.webp", estadio: "Stadium of Light", jogador: { nome: "Granit Xhaka", foto: "xhaka.webp" } },
  "Tottenham Hotspur FC": { nome: "Tottenham", cor: "#132257", escudo: "tottenham-hotspur.webp", estadio: "Tottenham Hotspur Stadium", jogador: { nome: "Micky van de Ven", foto: "vandeven.webp" } },

  // LaLiga 2026/27
  "Rayo Vallecano de Madrid": { nome: "Rayo Vallecano", cor: "#a5151c", escudo: "rayo-vallecano.webp", estadio: "Vallecas" },
  "Club Atlético de Madrid": { nome: "Atlético de Madrid", cor: "#a81421", escudo: "atletico-de-madrid.webp", jogador: { nome: "Jan Oblak", foto: "oblak.webp" } },
  "Levante UD": { nome: "Levante", cor: "#1c3f8f", escudo: "levante-ud.webp", estadio: "Ciutat de València" },
  "Valencia CF": { nome: "Valencia", cor: "#3a3a3a", escudo: "valencia-cf.webp", estadio: "Mestalla" },
  "Real Sociedad de Fútbol": { nome: "Real Sociedad", cor: "#0f4fa8", escudo: "real-sociedad.webp", estadio: "Anoeta" },
  "CA Osasuna": { nome: "Osasuna", cor: "#8f1016", escudo: "ca-osasuna.webp", estadio: "El Sadar" },
  "RCD Espanyol de Barcelona": { nome: "Espanyol", cor: "#0a67a8", escudo: "rcd-espanyol-barcelona.webp", estadio: "RCDE Stadium" },
  "FC Barcelona": { nome: "Barcelona", cor: "#7d1140", escudo: "fc-barcelona.webp", estadio: "Camp Nou" },
  "Villarreal CF": { nome: "Villarreal", cor: "#9c8300", escudo: "villarreal-cf.webp", estadio: "La Cerámica" },
  "Sevilla FC": { nome: "Sevilla", cor: "#a01020", escudo: "sevilla-fc.webp", estadio: "Sánchez-Pizjuán" },
  "Real Madrid CF": { nome: "Real Madrid", cor: "#4a4568", escudo: "real-madrid.webp", estadio: "Santiago Bernabéu", jogador: { nome: "Kylian Mbappé", foto: "mbappe.webp" } },
  "Getafe CF": { nome: "Getafe", cor: "#0b4d94", escudo: "getafe-cf.webp", estadio: "Coliseum" },
  "Málaga CF": { nome: "Málaga", cor: "#2f7fb8", escudo: "malaga-cf.webp", estadio: "La Rosaleda" },
  "Elche CF": { nome: "Elche", cor: "#0c6b3c", escudo: "elche-cf.webp", estadio: "Martínez Valero" },
  "Real Racing Club de Santander": { nome: "Racing", cor: "#0d6b3f", escudo: "racing-santander.webp", estadio: "El Sardinero" },
  "Athletic Club": { nome: "Athletic Bilbao", cor: "#a81421", escudo: "athletic-bilbao.webp", estadio: "San Mamés" },
  "Real Betis Balompié": { nome: "Betis", cor: "#0a7a45", escudo: "real-betis-balompie.webp", estadio: "La Cartuja" },
  "Deportivo Alavés": { nome: "Alavés", cor: "#0a4da0", escudo: "deportivo-alaves.webp", estadio: "Mendizorroza" },
  "RC Celta de Vigo": { nome: "Celta", cor: "#3a7cae", escudo: "celta-de-vigo.webp", estadio: "Balaídos", jogador: { nome: "Iago Aspas", foto: "aspas.webp" } },
  "RC Deportivo La Coruña": { nome: "La Coruña", cor: "#10559e", escudo: "deportivo-a-coruna.webp", estadio: "Riazor" },

  // NBA
  "New York Knicks": { nome: "Knicks", cor: "#00539b", escudo: "new-york-knicks.svg", estadio: "Madison Square Garden", jogador: { nome: "Jalen Brunson", foto: "brunson.webp" } },
  "San Antonio Spurs": { nome: "Spurs", cor: "#3b3f43", escudo: "san-antonio-spurs.svg", estadio: "Frost Bank Center", jogador: { nome: "Victor Wembanyama", foto: "wembanyama.webp" } },
  "Boston Celtics": { nome: "Celtics", cor: "#00652b", escudo: "boston-celtics.svg", estadio: "TD Garden", jogador: { nome: "Jayson Tatum", foto: "tatum.webp" } },
  "Miami Heat": { nome: "Heat", cor: "#8a0a2c", escudo: "miami-heat.svg", estadio: "Kaseya Center", jogador: { nome: "Bam Adebayo", foto: "adebayo.webp" } },
  "Los Angeles Lakers": { nome: "Lakers", cor: "#552583", escudo: "los-angeles-lakers.svg", estadio: "Crypto.com Arena", jogador: { nome: "Austin Reaves", foto: "reaves.webp" } },
  "Philadelphia 76ers": { nome: "76ers", cor: "#005a9c", escudo: "philadelphia-76ers.svg", estadio: "Xfinity Mobile Arena", jogador: { nome: "Tyrese Maxey", foto: "maxey.webp" } },
  "Minnesota Timberwolves": { nome: "Timberwolves", cor: "#174069", escudo: "minnesota-timberwolves.svg", estadio: "Target Center", jogador: { nome: "Anthony Edwards", foto: "edwards.webp" } },
  "Oklahoma City Thunder": { nome: "Thunder", cor: "#0077bd", escudo: "oklahoma-city-thunder.svg", estadio: "Paycom Center", jogador: { nome: "Shai Gilgeous-Alexander", foto: "sga.webp" } },
  "Golden State Warriors": { nome: "Warriors", cor: "#1d428a", escudo: "golden-state-warriors.svg", estadio: "Chase Center", jogador: { nome: "Stephen Curry", foto: "curry.webp" } },
  "Denver Nuggets": { nome: "Nuggets", cor: "#1a3a66", escudo: "denver-nuggets.svg", estadio: "Ball Arena", jogador: { nome: "Nikola Jokić", foto: "jokic.webp" } },

  // Copinha
  Corinthians: { nome: "Corinthians", cor: "#2b2b2b" },
  Santos: { nome: "Santos", cor: "#3a3a3a" },
  "Cerrado-GO": { nome: "Cerrado-GO", cor: "#4a4a4a" },
  "Olímpica de Itabaiana-SE": { nome: "Olímpica-SE", cor: "#4a4a4a" },
};
