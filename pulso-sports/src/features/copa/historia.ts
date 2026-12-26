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
  /** Eleita pela FIFA; em algumas edições antigas não havia prêmio. */
  craque?: string;
  brasil: string;
  texto: string;
  /** Só foto do time campeão. Sem ela, a parede mostra a bandeira e a taça. */
  foto?: { credito: Foto; legenda: string; arquivo: string };
};

export type Taca = { nome: string; periodo?: string; src: string; largura: number; altura: number };

/** A taça que o campeão daquele ano ergueu. */
export const tacaDe = (copa: Copa, ano: number): Taca => (copa.tacaAntiga && ano <= copa.tacaAntiga.ate ? copa.tacaAntiga : copa.taca);

/** Tudo o que a seção de história precisa para contar uma Copa. */
export type Copa = {
  feminina: boolean;
  selecoes: Record<string, string>;
  edicoes: Edicao[];
  chamada: string;
  taca: Taca;
  /** A taça que valia antes, até o ano `ate`. Só na masculina. */
  tacaAntiga?: Taca & { ate: number };
  /** Ordem dos blocos no pódio, da esquerda para a direita. */
  campeas: string[];
  recordes: { numero: string; texto: string }[];
  fonte: string;
};

const SELECAO: Record<string, string> = {
  us: "Estados Unidos", no: "Noruega", de: "Alemanha", jp: "Japão", es: "Espanha", se: "Suécia", cn: "China",
  br: "Brasil", nl: "Países Baixos", "gb-eng": "Inglaterra", au: "Austrália", fr: "França", ca: "Canadá",
};

/** As nove edições, conferidas na Wikipédia em inglês em 25/12/2026. */
const EDICOES: Edicao[] = [
  {
    ano: 1991, sede: "China", datas: "16 a 30 de novembro", podio: ["us", "no", "se", "de"],
    placar: "2 x 1", gols: "Akers, duas vezes. Medalen descontou",
    estadio: "Estádio Tianhe, Cantão", publico: "63.000", selecoes: 12,
    artilheira: "Michelle Akers, 10 gols", craque: "Carin Jennings",
    brasil: "Caiu na fase de grupos, com uma vitória",
    texto: "A primeira edição teve jogos de 80 minutos. Michelle Akers marcou o gol do título aos 78, quando a final já ia para a prorrogação.",
    foto: { credito: "historia1991", arquivo: "1991", legenda: "Os Estados Unidos erguem a taça na China" },
  },
  {
    ano: 1995, sede: "Suécia", datas: "5 a 18 de junho", podio: ["no", "de", "us", "cn"],
    placar: "2 x 0", gols: "Riise e Pettersen",
    estadio: "Råsunda, Solna", publico: "17.158", selecoes: 12,
    artilheira: "Ann Kristin Aarønes, 6 gols", craque: "Hege Riise",
    brasil: "Caiu na fase de grupos, com uma vitória",
    texto: "Vice em 1991, a Noruega voltou à final e resolveu em três minutos: Hege Riise abriu o placar aos 37 e Marianne Pettersen ampliou aos 40.",
    foto: { credito: "historia1995", arquivo: "1995", legenda: "A Noruega ergue a taça na Suécia" },
  },
  {
    ano: 1999, sede: "Estados Unidos", datas: "19 de junho a 10 de julho", podio: ["us", "cn", "br", "no"],
    placar: "0 x 0", decisao: "5 a 4 nos pênaltis", gols: "Chastain bateu o último pênalti",
    estadio: "Rose Bowl, Pasadena", publico: "90.185", selecoes: 16,
    artilheira: "Sissi e Sun Wen, 7 gols", craque: "Sun Wen",
    brasil: "Terceiro lugar, nos pênaltis contra a Noruega",
    texto: "Mais de 90 mil pessoas viram Brandi Chastain converter o pênalti do título e comemorar de joelhos. O Brasil subiu ao pódio pela primeira vez, com Sissi entre as artilheiras.",
    foto: { credito: "historia1999", arquivo: "1999", legenda: "Os Estados Unidos erguem a taça em Pasadena" },
  },
  {
    ano: 2003, sede: "Estados Unidos", datas: "20 de setembro a 12 de outubro", podio: ["de", "se", "us", "ca"],
    placar: "2 x 1", decisao: "com gol de ouro", gols: "Meinert e Künzer. Ljungberg abriu o placar",
    estadio: "Home Depot Center, Carson", publico: "26.137", selecoes: 16,
    artilheira: "Birgit Prinz, 7 gols", craque: "Birgit Prinz",
    brasil: "Parou nas quartas, contra a Suécia",
    texto: "Nia Künzer saiu do banco e, de cabeça, fez o gol de ouro aos 98 minutos. Foi o último título mundial decidido por essa regra.",
    foto: { credito: "historia2003", arquivo: "2003", legenda: "A Alemanha ergue a taça em Carson" },
  },
  {
    ano: 2007, sede: "China", datas: "10 a 30 de setembro", podio: ["de", "br", "us", "no"],
    placar: "2 x 0", gols: "Prinz e Laudehr",
    estadio: "Hongkou, Xangai", publico: "31.000", selecoes: 16,
    artilheira: "Marta, 7 gols", craque: "Marta",
    brasil: "Vice-campeão, a melhor campanha da história",
    texto: "O Brasil fez 4 a 0 nos Estados Unidos na semifinal e chegou à decisão. A Alemanha não sofreu nenhum gol na Copa inteira e foi a primeira a ganhar duas seguidas.",
    foto: { credito: "historia2007", arquivo: "2007", legenda: "A Alemanha ergue a taça em Xangai" },
  },
  {
    ano: 2011, sede: "Alemanha", datas: "26 de junho a 17 de julho", podio: ["jp", "us", "se", "fr"],
    placar: "2 x 2", decisao: "3 a 1 nos pênaltis", gols: "Miyama e Sawa. Morgan e Wambach para os EUA",
    estadio: "Waldstadion, Frankfurt", publico: "48.817", selecoes: 16,
    artilheira: "Homare Sawa, 5 gols", craque: "Homare Sawa",
    brasil: "Parou nas quartas, nos pênaltis, contra os Estados Unidos",
    texto: "O Japão ficou atrás duas vezes e buscou o empate nas duas. O segundo gol saiu aos 117 minutos, com Sawa. É o único título de uma seleção asiática.",
    foto: { credito: "historia2011", arquivo: "2011", legenda: "O Japão ergue a taça em Frankfurt" },
  },
  {
    ano: 2015, sede: "Canadá", datas: "6 de junho a 5 de julho", podio: ["us", "jp", "gb-eng", "de"],
    placar: "5 x 2", gols: "Lloyd, três vezes, Holiday e Heath. Ōgimi e Johnston, contra, para o Japão",
    estadio: "BC Place, Vancouver", publico: "53.341", selecoes: 24,
    artilheira: "Célia Šašić e Carli Lloyd, 6 gols", craque: "Carli Lloyd",
    brasil: "Caiu nas oitavas, contra a Austrália",
    texto: "Carli Lloyd fez três gols em 16 minutos, um deles do meio de campo. Foi a primeira Copa com 24 seleções e a primeira toda em grama sintética.",
    foto: { credito: "historia2015", arquivo: "2015", legenda: "Os Estados Unidos erguem a taça em Vancouver" },
  },
  {
    ano: 2019, sede: "França", datas: "7 de junho a 7 de julho", podio: ["us", "nl", "se", "gb-eng"],
    placar: "2 x 0", gols: "Rapinoe, de pênalti, e Lavelle",
    estadio: "Parc Olympique Lyonnais, Lyon", publico: "57.900", selecoes: 24,
    artilheira: "Rapinoe, Morgan e Ellen White, 6 gols", craque: "Megan Rapinoe",
    brasil: "Caiu nas oitavas, na prorrogação, contra a França",
    texto: "Quarto título dos Estados Unidos, que começaram a campanha com 13 a 0 na Tailândia. Marta chegou a 17 gols e passou o alemão Klose, que tinha 16 na Copa masculina.",
    foto: { credito: "historia2019", arquivo: "2019", legenda: "Os Estados Unidos erguem a taça em Lyon" },
  },
  {
    ano: 2023, sede: "Austrália e Nova Zelândia", datas: "20 de julho a 20 de agosto", podio: ["es", "gb-eng", "se", "au"],
    placar: "1 x 0", gols: "Olga Carmona",
    estadio: "Stadium Australia, Sydney", publico: "75.784", selecoes: 32,
    artilheira: "Hinata Miyazawa, 5 gols", craque: "Aitana Bonmatí",
    brasil: "Caiu na fase de grupos",
    texto: "Primeira Copa com 32 seleções e quase dois milhões de torcedores. A Espanha tinha perdido de 4 a 0 para o Japão na fase de grupos e terminou campeã.",
    foto: { credito: "historia2023", arquivo: "2023", legenda: "A Espanha com a taça em Sydney" },
  },
];

export const COPA_FEMININA: Copa = {
  feminina: true,
  selecoes: SELECAO,
  edicoes: EDICOES,
  chamada: "Nove edições, cinco campeãs.",
  taca: { nome: "Taça da Copa Feminina", src: "/imagens/copa-taca.webp", largura: 244, altura: 900 },
  campeas: ["no", "de", "us", "jp", "es"],
  recordes: [
    { numero: "17", texto: "gols de Marta, a maior artilheira da Copa Feminina" },
    { numero: "7", texto: "Copas disputadas por Formiga, de 1995 a 2019" },
    { numero: "13 a 0", texto: "dos Estados Unidos na Tailândia em 2019, a maior goleada" },
    { numero: "90.185", texto: "pessoas na final de 1999, o maior público de um jogo" },
  ],
  fonte: "https://en.wikipedia.org/wiki/FIFA_Women%27s_World_Cup",
};
