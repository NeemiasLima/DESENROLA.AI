import type { FOTOS } from "@/config/fotos";

type Foto = keyof typeof FOTOS;

export type Edicao = {
  ano: number;
  sede: string;
  datas: string;
  /** Códigos de SELECAO: campeã, vice, terceira e quarta. */
  podio: [string, string, string, string];
  placar: string;
  /** Pênaltis ou gol de ouro, quando a final não acabou nos 90 minutos. */
  decisao?: string;
  gols: string;
  estadio: string;
  publico: string;
  selecoes: number;
  artilheira: string;
  craque: string;
  brasil: string;
  texto: string;
  legenda: string;
  foto: Foto;
};

export const SELECAO: Record<string, string> = {
  us: "Estados Unidos", no: "Noruega", de: "Alemanha", jp: "Japão", es: "Espanha", se: "Suécia", cn: "China",
  br: "Brasil", nl: "Países Baixos", "gb-eng": "Inglaterra", au: "Austrália", fr: "França", ca: "Canadá",
};

/** As nove edições, conferidas na Wikipédia em inglês em 25/12/2026. */
export const EDICOES: Edicao[] = [
  {
    ano: 1991, sede: "China", datas: "16 a 30 de novembro", podio: ["us", "no", "se", "de"],
    placar: "2 x 1", gols: "Akers, duas vezes. Medalen descontou",
    estadio: "Estádio Tianhe, Cantão", publico: "63.000", selecoes: 12,
    artilheira: "Michelle Akers, 10 gols", craque: "Carin Jennings",
    brasil: "Caiu na fase de grupos, com uma vitória",
    texto: "A primeira edição teve jogos de 80 minutos. Michelle Akers marcou o gol do título aos 78, quando a final já ia para a prorrogação.",
    legenda: "Estádio Tianhe, palco da final, em 2010", foto: "historia1991",
  },
  {
    ano: 1995, sede: "Suécia", datas: "5 a 18 de junho", podio: ["no", "de", "us", "cn"],
    placar: "2 x 0", gols: "Riise e Pettersen",
    estadio: "Råsunda, Solna", publico: "17.158", selecoes: 12,
    artilheira: "Ann Kristin Aarønes, 6 gols", craque: "Hege Riise",
    brasil: "Caiu na fase de grupos, com uma vitória",
    texto: "Vice em 1991, a Noruega voltou à final e resolveu em três minutos: Hege Riise abriu o placar aos 37 e Marianne Pettersen ampliou aos 40.",
    legenda: "Råsunda, palco da final, em 2007", foto: "historia1995",
  },
  {
    ano: 1999, sede: "Estados Unidos", datas: "19 de junho a 10 de julho", podio: ["us", "cn", "br", "no"],
    placar: "0 x 0", decisao: "5 a 4 nos pênaltis", gols: "Chastain bateu o último pênalti",
    estadio: "Rose Bowl, Pasadena", publico: "90.185", selecoes: 16,
    artilheira: "Sissi e Sun Wen, 7 gols", craque: "Sun Wen",
    brasil: "Terceiro lugar, nos pênaltis contra a Noruega",
    texto: "Mais de 90 mil pessoas viram Brandi Chastain converter o pênalti do título e comemorar de joelhos. O Brasil subiu ao pódio pela primeira vez, com Sissi entre as artilheiras.",
    legenda: "As campeãs na Casa Branca, em 19 de julho de 1999", foto: "historia1999",
  },
  {
    ano: 2003, sede: "Estados Unidos", datas: "20 de setembro a 12 de outubro", podio: ["de", "se", "us", "ca"],
    placar: "2 x 1", decisao: "com gol de ouro", gols: "Meinert e Künzer. Ljungberg abriu o placar",
    estadio: "Home Depot Center, Carson", publico: "26.137", selecoes: 16,
    artilheira: "Birgit Prinz, 7 gols", craque: "Birgit Prinz",
    brasil: "Parou nas quartas, contra a Suécia",
    texto: "Nia Künzer saiu do banco e, de cabeça, fez o gol de ouro aos 98 minutos. Foi o último título mundial decidido por essa regra.",
    legenda: "Alemanha e Suécia em campo na final de 2003", foto: "historia2003",
  },
  {
    ano: 2007, sede: "China", datas: "10 a 30 de setembro", podio: ["de", "br", "us", "no"],
    placar: "2 x 0", gols: "Prinz e Laudehr",
    estadio: "Hongkou, Xangai", publico: "31.000", selecoes: 16,
    artilheira: "Marta, 7 gols", craque: "Marta",
    brasil: "Vice-campeão, a melhor campanha da história",
    texto: "O Brasil fez 4 a 0 nos Estados Unidos na semifinal e chegou à decisão. A Alemanha não sofreu nenhum gol na Copa inteira e foi a primeira a ganhar duas seguidas.",
    legenda: "As campeãs na sacada da prefeitura de Frankfurt, em 2007", foto: "historia2007",
  },
  {
    ano: 2011, sede: "Alemanha", datas: "26 de junho a 17 de julho", podio: ["jp", "us", "se", "fr"],
    placar: "2 x 2", decisao: "3 a 1 nos pênaltis", gols: "Miyama e Sawa. Morgan e Wambach para os EUA",
    estadio: "Waldstadion, Frankfurt", publico: "48.817", selecoes: 16,
    artilheira: "Homare Sawa, 5 gols", craque: "Homare Sawa",
    brasil: "Parou nas quartas, nos pênaltis, contra os Estados Unidos",
    texto: "O Japão ficou atrás duas vezes e buscou o empate nas duas. O segundo gol saiu aos 117 minutos, com Sawa. É o único título de uma seleção asiática.",
    legenda: "O Japão recebe a taça em Frankfurt, em 17 de julho de 2011", foto: "historia2011",
  },
  {
    ano: 2015, sede: "Canadá", datas: "6 de junho a 5 de julho", podio: ["us", "jp", "gb-eng", "de"],
    placar: "5 x 2", gols: "Lloyd, três vezes, Holiday e Heath. Ōgimi e Johnston, contra, para o Japão",
    estadio: "BC Place, Vancouver", publico: "53.341", selecoes: 24,
    artilheira: "Célia Šašić e Carli Lloyd, 6 gols", craque: "Carli Lloyd",
    brasil: "Caiu nas oitavas, contra a Austrália",
    texto: "Carli Lloyd fez três gols em 16 minutos, um deles do meio de campo. Foi a primeira Copa com 24 seleções e a primeira toda em grama sintética.",
    legenda: "Comemoração de gol dos Estados Unidos na final de 2015", foto: "historia2015",
  },
  {
    ano: 2019, sede: "França", datas: "7 de junho a 7 de julho", podio: ["us", "nl", "se", "gb-eng"],
    placar: "2 x 0", gols: "Rapinoe, de pênalti, e Lavelle",
    estadio: "Parc Olympique Lyonnais, Lyon", publico: "57.900", selecoes: 24,
    artilheira: "Rapinoe, Morgan e Ellen White, 6 gols", craque: "Megan Rapinoe",
    brasil: "Caiu nas oitavas, na prorrogação, contra a França",
    texto: "Quarto título dos Estados Unidos, que começaram a campanha com 13 a 0 na Tailândia. Marta chegou a 17 gols e passou o alemão Klose, que tinha 16 na Copa masculina.",
    legenda: "Os Estados Unidos erguem a taça em Lyon, em 7 de julho de 2019", foto: "historia2019",
  },
  {
    ano: 2023, sede: "Austrália e Nova Zelândia", datas: "20 de julho a 20 de agosto", podio: ["es", "gb-eng", "se", "au"],
    placar: "1 x 0", gols: "Olga Carmona",
    estadio: "Stadium Australia, Sydney", publico: "75.784", selecoes: 32,
    artilheira: "Hinata Miyazawa, 5 gols", craque: "Aitana Bonmatí",
    brasil: "Caiu na fase de grupos",
    texto: "Primeira Copa com 32 seleções e quase dois milhões de torcedores. A Espanha tinha perdido de 4 a 0 para o Japão na fase de grupos e terminou campeã.",
    legenda: "A Espanha com a taça em Sydney, em 20 de agosto de 2023", foto: "historia2023",
  },
];

/** Seleções campeãs, na ordem em que aparecem no pódio. */
export const CAMPEAS = [
  { codigo: "no", titulos: [1995] },
  { codigo: "de", titulos: [2003, 2007] },
  { codigo: "us", titulos: [1991, 1999, 2015, 2019] },
  { codigo: "jp", titulos: [2011] },
  { codigo: "es", titulos: [2023] },
];

/** Quem marcou cada título. A data da foto aparece quando ela não é da época. */
export const CRAQUES: { ano: number; codigo: string; nome: string; feito: string; arquivo: string; foto: Foto; quando?: string }[] = [
  { ano: 1991, codigo: "us", nome: "Michelle Akers", feito: "Dez gols na Copa, dois deles na final", arquivo: "akers", foto: "akers", quando: "2026" },
  { ano: 1995, codigo: "no", nome: "Hege Riise", feito: "Craque da Copa e gol na final", arquivo: "riise", foto: "riise", quando: "2017" },
  { ano: 1999, codigo: "us", nome: "Brandi Chastain", feito: "Bateu o pênalti do título", arquivo: "chastain", foto: "chastain", quando: "2023" },
  { ano: 2003, codigo: "de", nome: "Birgit Prinz", feito: "Artilheira e craque da Copa", arquivo: "prinz", foto: "prinz", quando: "2008" },
  { ano: 2007, codigo: "de", nome: "Nadine Angerer", feito: "Nenhum gol sofrido na Copa inteira", arquivo: "angerer", foto: "angerer", quando: "2024" },
  { ano: 2011, codigo: "jp", nome: "Homare Sawa", feito: "Capitã, artilheira e craque", arquivo: "sawa", foto: "sawa" },
  { ano: 2015, codigo: "us", nome: "Carli Lloyd", feito: "Três gols na final, em 16 minutos", arquivo: "lloyd", foto: "lloyd", quando: "2012" },
  { ano: 2019, codigo: "us", nome: "Megan Rapinoe", feito: "Artilheira, craque e gol na final", arquivo: "rapinoe", foto: "rapinoe" },
  { ano: 2023, codigo: "es", nome: "Olga Carmona", feito: "Fez o gol do título", arquivo: "carmona", foto: "carmona", quando: "2024" },
];

export const RECORDES = [
  { numero: "17", texto: "gols de Marta, a maior artilheira da Copa Feminina" },
  { numero: "7", texto: "Copas disputadas por Formiga, de 1995 a 2019" },
  { numero: "13 a 0", texto: "dos Estados Unidos na Tailândia em 2019, a maior goleada" },
  { numero: "90.185", texto: "pessoas na final de 1999, o maior público de um jogo" },
];
