import type { Grupo, JogoDeGrupo, JogoEliminatorio, Sede, Selecao } from "./tipos";

/** Copa Feminina de 2027. Sorteio de 11/12/2026, conferido em 25/12/2026. Horários de Brasília. */
export const FONTE = { nome: "Wikipédia em inglês", url: "https://en.wikipedia.org/wiki/2027_FIFA_Women%27s_World_Cup" };

export const SEDES: Record<string, Sede> = {
  rio: { cidade: "Rio de Janeiro", estadio: "Maracanã" },
  brasilia: { cidade: "Brasília", estadio: "Mané Garrincha" },
  bh: { cidade: "Belo Horizonte", estadio: "Mineirão" },
  fortaleza: { cidade: "Fortaleza", estadio: "Castelão" },
  poa: { cidade: "Porto Alegre", estadio: "Beira-Rio" },
  sp: { cidade: "São Paulo", estadio: "Neo Química Arena" },
  salvador: { cidade: "Salvador", estadio: "Fonte Nova" },
  recife: { cidade: "Recife", estadio: "Arena Pernambuco" },
};

/** Três vagas saem da repescagem, em 2027: por isso, duas bandeiras. */
export const GRUPOS: Grupo[] = [
  {
    letra: "A",
    selecoes: [
      { id: "bra", nome: "Brasil", bandeiras: ["br"] },
      { id: "nzl", nome: "Nova Zelândia", bandeiras: ["nz"] },
      { id: "prk", nome: "Coreia do Norte", bandeiras: ["kp"] },
      { id: "aut-slv", nome: "Áustria ou El Salvador", bandeiras: ["at", "sv"] },
    ],
  },
  {
    letra: "B",
    selecoes: [
      { id: "eng", nome: "Inglaterra", bandeiras: ["gb-eng"] },
      { id: "mar", nome: "Marrocos", bandeiras: ["ma"] },
      { id: "col", nome: "Colômbia", bandeiras: ["co"] },
      { id: "den", nome: "Dinamarca", bandeiras: ["dk"] },
    ],
  },
  {
    letra: "C",
    selecoes: [
      { id: "esp", nome: "Espanha", bandeiras: ["es"] },
      { id: "aus", nome: "Austrália", bandeiras: ["au"] },
      { id: "mwi", nome: "Malaui", bandeiras: ["mw"] },
      { id: "arg", nome: "Argentina", bandeiras: ["ar"] },
    ],
  },
  {
    letra: "D",
    selecoes: [
      { id: "can", nome: "Canadá", bandeiras: ["ca"] },
      { id: "chn", nome: "China", bandeiras: ["cn"] },
      { id: "ita", nome: "Itália", bandeiras: ["it"] },
      { id: "ven-rsa", nome: "Venezuela ou África do Sul", bandeiras: ["ve", "za"] },
    ],
  },
  {
    letra: "E",
    selecoes: [
      { id: "ger", nome: "Alemanha", bandeiras: ["de"] },
      { id: "kor", nome: "Coreia do Sul", bandeiras: ["kr"] },
      { id: "nor", nome: "Noruega", bandeiras: ["no"] },
      { id: "hai-gha", nome: "Haiti ou Gana", bandeiras: ["ht", "gh"] },
    ],
  },
  {
    letra: "F",
    selecoes: [
      { id: "fra", nome: "França", bandeiras: ["fr"] },
      { id: "isl", nome: "Islândia", bandeiras: ["is"] },
      { id: "cmr", nome: "Camarões", bandeiras: ["cm"] },
      { id: "jam", nome: "Jamaica", bandeiras: ["jm"] },
    ],
  },
  {
    letra: "G",
    selecoes: [
      { id: "jpn", nome: "Japão", bandeiras: ["jp"] },
      { id: "mex", nome: "México", bandeiras: ["mx"] },
      { id: "ned", nome: "Países Baixos", bandeiras: ["nl"] },
      { id: "alg", nome: "Argélia", bandeiras: ["dz"] },
    ],
  },
  {
    letra: "H",
    selecoes: [
      { id: "usa", nome: "Estados Unidos", bandeiras: ["us"] },
      { id: "phi", nome: "Filipinas", bandeiras: ["ph"] },
      { id: "irl", nome: "Irlanda", bandeiras: ["ie"] },
      { id: "swe", nome: "Suécia", bandeiras: ["se"] },
    ],
  },
];

export const SELECOES: Record<string, Selecao> = Object.fromEntries(GRUPOS.flatMap((g) => g.selecoes.map((s) => [s.id, s])));

const g = (numero: number, inicio: string, casa: string, fora: string, sede: string): JogoDeGrupo => ({ numero, inicio, casa, fora, sede });
export const JOGOS_DE_GRUPO: JogoDeGrupo[] = [
  g(1, "2027-06-24T16:00", "bra", "nzl", "rio"),
  g(2, "2027-06-25T20:00", "prk", "aut-slv", "salvador"),
  g(3, "2027-06-25T13:00", "col", "den", "brasilia"),
  g(4, "2027-06-25T16:00", "eng", "mar", "sp"),
  g(5, "2027-06-26T15:00", "esp", "aus", "bh"),
  g(6, "2027-06-26T18:00", "mwi", "arg", "poa"),
  g(7, "2027-06-26T12:30", "ita", "ven-rsa", "fortaleza"),
  g(8, "2027-06-26T21:00", "can", "chn", "rio"),
  g(9, "2027-06-27T12:30", "ger", "hai-gha", "recife"),
  g(10, "2027-06-27T21:00", "kor", "nor", "brasilia"),
  g(11, "2027-06-27T15:30", "fra", "isl", "salvador"),
  g(12, "2027-06-27T18:00", "cmr", "jam", "sp"),
  g(13, "2027-06-28T15:00", "ned", "alg", "fortaleza"),
  g(14, "2027-06-28T18:00", "jpn", "mex", "bh"),
  g(15, "2027-06-28T21:00", "usa", "phi", "poa"),
  g(16, "2027-06-29T16:00", "irl", "swe", "salvador"),
  g(17, "2027-06-29T13:00", "aut-slv", "nzl", "recife"),
  g(18, "2027-06-29T20:00", "bra", "prk", "sp"),
  g(19, "2027-06-30T18:00", "eng", "col", "bh"),
  g(20, "2027-06-30T15:00", "den", "mar", "poa"),
  g(21, "2027-06-30T21:00", "arg", "aus", "rio"),
  g(22, "2027-07-01T14:00", "esp", "mwi", "brasilia"),
  g(23, "2027-07-01T20:00", "ven-rsa", "chn", "recife"),
  g(24, "2027-07-01T17:00", "can", "ita", "sp"),
  g(25, "2027-07-02T16:00", "ger", "kor", "fortaleza"),
  g(26, "2027-07-02T19:00", "nor", "hai-gha", "salvador"),
  g(27, "2027-07-02T13:00", "jam", "isl", "bh"),
  g(28, "2027-07-03T16:00", "fra", "cmr", "poa"),
  g(29, "2027-07-03T13:00", "alg", "mex", "recife"),
  g(30, "2027-07-03T20:00", "jpn", "ned", "rio"),
  g(31, "2027-07-04T13:00", "swe", "phi", "fortaleza"),
  g(32, "2027-07-04T16:00", "usa", "irl", "sp"),
  g(33, "2027-07-04T19:00", "nzl", "prk", "salvador"),
  g(34, "2027-07-04T19:00", "aut-slv", "bra", "brasilia"),
  g(35, "2027-07-05T16:00", "mar", "col", "recife"),
  g(36, "2027-07-05T16:00", "den", "eng", "rio"),
  g(37, "2027-07-05T19:00", "arg", "esp", "bh"),
  g(38, "2027-07-05T19:00", "aus", "mwi", "poa"),
  g(39, "2027-07-06T20:00", "ven-rsa", "can", "fortaleza"),
  g(40, "2027-07-06T20:00", "chn", "ita", "brasilia"),
  g(41, "2027-07-07T14:00", "hai-gha", "kor", "recife"),
  g(42, "2027-07-07T14:00", "nor", "ger", "bh"),
  g(43, "2027-07-07T17:00", "isl", "cmr", "salvador"),
  g(44, "2027-07-07T17:00", "jam", "fra", "rio"),
  g(45, "2027-07-08T16:00", "mex", "ned", "fortaleza"),
  g(46, "2027-07-08T16:00", "alg", "jpn", "sp"),
  g(47, "2027-07-08T21:00", "swe", "usa", "brasilia"),
  g(48, "2027-07-08T21:00", "phi", "irl", "poa"),
];

/**
 * Vagas: "A1" é o 1º do Grupo A, "B2" o 2º do Grupo B, "V49" quem vencer
 * o jogo 49 e "P61" quem perder o jogo 61.
 */
const e = (numero: number, inicio: string, a: string, b: string, sede: string): JogoEliminatorio => ({ numero, inicio, vagas: [a, b], sede });
export const ELIMINATORIAS: JogoEliminatorio[] = [
  e(49, "2027-07-10T20:00", "A1", "B2", "fortaleza"),
  e(50, "2027-07-10T16:00", "C1", "D2", "recife"),
  e(51, "2027-07-11T13:00", "B1", "A2", "bh"),
  e(52, "2027-07-11T17:00", "D1", "C2", "sp"),
  e(53, "2027-07-12T16:00", "E1", "F2", "poa"),
  e(54, "2027-07-12T20:00", "G1", "H2", "salvador"),
  e(55, "2027-07-13T14:00", "F1", "E2", "fortaleza"),
  e(56, "2027-07-13T18:00", "H1", "G2", "brasilia"),
  e(57, "2027-07-16T20:00", "V49", "V50", "bh"),
  e(58, "2027-07-16T16:00", "V53", "V54", "rio"),
  e(59, "2027-07-17T17:00", "V51", "V52", "fortaleza"),
  e(60, "2027-07-17T13:00", "V55", "V56", "sp"),
  e(61, "2027-07-20T16:00", "V57", "V58", "sp"),
  e(62, "2027-07-21T16:00", "V59", "V60", "rio"),
  e(63, "2027-07-24T16:00", "P61", "P62", "sp"),
  e(64, "2027-07-25T16:00", "V61", "V62", "rio"),
];
