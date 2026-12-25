/** Fotos reais do Wikimedia Commons, com autor e licença conferidos em cada arquivo. */
export type FotoCreditada = { titulo: string; autor: string; licenca: string; url: string };

export const FOTOS = {
  boxing: { titulo: "Everton x Sunderland, 2026", autor: "Tomsk Toffee", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Everton_Sunderland_2026.jpg" },
  nba: { titulo: "Victor Wembanyama, 2024", autor: "Frenchieinportland", licenca: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Victor_Wembanyama_San_Antonio_Spurs_2024.jpg" },
  lebron: { titulo: "LeBron James, 2026", autor: "Erik Drost", licenca: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:LeBron_James_%2855095816551%29.jpg" },
  fonseca: { titulo: "João Fonseca na Basileia, 2025", autor: "Peter Arnold", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Jo%C3%A3o_Fonseca_has_won_Swiss_Indoors_Basel_2025.jpg" },
  palmeiras: { titulo: "Palmeiras x Ceará no Allianz Parque, 2025", autor: "Guilherme", licenca: "CC0", url: "https://commons.wikimedia.org/wiki/File:Palmeiras_vs._Cear%C3%A1_-_10_August_2025_-_Campeonato_Brasileiro_-_Allianz_Parque.jpg" },
  volei: { titulo: "Sada Cruzeiro x UPCN, 2013", autor: "Igordebraga", licenca: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Sada_Cruzeiro_UPCN_2013-10-19.jpg" },
  flamengo: { titulo: "Jogo do Flamengo no Maracanã", autor: "Drmarcelodavid", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Maracan%C3%A3_-_Jogo_do_Flamengo.jpg" },
  copa: { titulo: "Final olímpica feminina no Maracanã, 2016", autor: "Rafael Henrique Serra", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sweden_vs_Germany%2C_final%2C_women%27s_football_tournament_at_the_2016_Summer_Olympics%2C_Maracan%C3%A3_Stadium%2C_Rio_de_Janeiro%2C_Brazil.jpg" },
  antonelli: { titulo: "Kimi Antonelli no GP da China, 2026", autor: "Liauzh", licenca: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:2026_Chinese_GP_-_Mercedes_-_Kimi_Antonelli_-_Post_Race_Celebration.jpg" },
  newcastle: { titulo: "Newcastle x Manchester United no St James' Park, 2021", autor: "Viencl09", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:SJP-NUFCvMUFC%2827_Dec_21%29.jpg" },
  madrid: { titulo: "Estádio Santiago Bernabéu", autor: "Daniel", licenca: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Estadio_Santiago_Bernabeu_%2853988716884%29.jpg" },
  f1car: { titulo: "Kimi Antonelli em Las Vegas, 2026", autor: "Wexford001", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Kimi_Antonelli_Kerb_Las_Vegas_2026_FP3.png" },
  maracana: { titulo: "Brasil x Chile no Maracanã, 2022", autor: "Boaventuravinicius", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Brasil_4_vs_0_Chile_no_Maracan%C3%A3_em_2022.jpg" },
  knicks: { titulo: "Madison Square Garden", autor: "Daniel", licenca: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Nets_%40_Knicks_-_2_%287639246604%29.jpg" },
  lakers: { titulo: "Crypto.com Arena, 2023", autor: "Troutfarm27", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Crypto.com_Arena_interior_2023.jpg" },
  warriors: { titulo: "Chase Center", autor: "Américo Toledano", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:San_Francisco_-_Chase_Center_002.jpg" },
  villa: { titulo: "Villa Park, 2023", autor: "Arne Müseler", licenca: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:2023_08_02_arne_mueseler_00201-Verbessert-RR_%2853106399539%29.jpg" },
  everton: { titulo: "Everton x Ipswich no Hill Dickinson Stadium, 2026", autor: "Tomsk Toffee", licenca: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Hill_Dickinson_Stadium_Everton_v_Ipswich_Town_2026_2.jpg" },
  fulham: { titulo: "Fulham x Nottingham Forest, 2025", autor: "Timmy96", licenca: "CC0", url: "https://commons.wikimedia.org/wiki/File:Fulham_v_Nottingham_Forest_22122025_%285%29.jpg" },
  tottenham: { titulo: "Tottenham Hotspur Stadium", autor: "Acabashi", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Tottenham_Hotspur_Stadium_overall_view.jpg" },
  ipswich: { titulo: "Ipswich x Millwall no Portman Road, 2023", autor: "James Cracknell", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Town_v_Millwall%2C_Nov_2023.jpg" },
  hull: { titulo: "MKM Stadium", autor: "NONONSENSEDEFENDING", licenca: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:MKM_Stadium_North_Stand_View.jpg" },
  coventry: { titulo: "Coventry Building Society Arena, 2026", autor: "Futbol1987", licenca: "CC0", url: "https://commons.wikimedia.org/wiki/File:CBS_Arena_Jan26.jpg" },
  united: { titulo: "Old Trafford, 2012", autor: "Daniel", licenca: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:2012_Olympic_Football_-_Old_Trafford_%284%29.jpg" },
  rayo: { titulo: "Estádio de Vallecas, 2025", autor: "4theliberty", licenca: "CC0", url: "https://commons.wikimedia.org/wiki/File:Estadio_de_Vallecas_18_de_febrero_de_2025.jpg" },
} satisfies Record<string, FotoCreditada>;

export const creditoDe = ({ autor, licenca, url }: FotoCreditada) => ({ texto: `${autor}, ${licenca}`, url });
