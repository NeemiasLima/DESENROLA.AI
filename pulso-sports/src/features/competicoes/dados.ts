import type { Competicao } from "./tipos";

/** Competições reais, descritas só com informações públicas de formato. */
export const competicoes: Competicao[] = [
  {
    id: "copa-feminina-2027",
    nome: "Copa Feminina 2027",
    modalidade: "Futebol",
    abrangencia: "Internacional",
    resumo: "O primeiro Mundial feminino na América do Sul começa e termina no Maracanã.",
    numeros: [
      { valor: "32", rotulo: "seleções" },
      { valor: "64", rotulo: "jogos" },
      { valor: "8", rotulo: "cidades" },
    ],
    imagem: "/imagens/competicoes/copa.webp",
  },
  {
    id: "brasileirao",
    nome: "Brasileirão",
    modalidade: "Futebol",
    abrangencia: "Nacional",
    resumo: "Todos contra todos, em casa e fora. Pontos corridos desde 2003.",
    numeros: [
      { valor: "20", rotulo: "clubes" },
      { valor: "38", rotulo: "rodadas" },
      { valor: "380", rotulo: "jogos" },
    ],
    imagem: "/imagens/competicoes/brasileirao.webp",
  },
  {
    id: "formula-1",
    nome: "Fórmula 1",
    modalidade: "Automobilismo",
    abrangencia: "Internacional",
    resumo: "Carros novos, asas móveis e uma corrida em Interlagos no calendário.",
    numeros: [
      { valor: "11", rotulo: "equipes" },
      { valor: "22", rotulo: "pilotos" },
      { valor: "350 kW", rotulo: "de motor elétrico" },
    ],
    imagem: "/imagens/competicoes/f1.webp",
  },
  {
    id: "nba",
    nome: "NBA",
    modalidade: "Basquete",
    abrangencia: "Internacional",
    resumo: "Uma maratona de outubro a abril antes de os playoffs começarem de verdade.",
    numeros: [
      { valor: "30", rotulo: "equipes" },
      { valor: "82", rotulo: "jogos por time" },
      { valor: "7", rotulo: "jogos por série" },
    ],
    imagem: "/imagens/competicoes/nba.webp",
  },
  {
    id: "superliga",
    nome: "Superliga",
    modalidade: "Vôlei",
    abrangencia: "Nacional",
    resumo: "O campeonato brasileiro de vôlei, no masculino e no feminino.",
    numeros: [
      { valor: "2", rotulo: "torneios" },
      { valor: "25", rotulo: "pontos por set" },
      { valor: "5", rotulo: "sets no máximo" },
    ],
    imagem: "/imagens/competicoes/superliga.webp",
  },
  {
    id: "grand-slams",
    nome: "Grand Slams",
    modalidade: "Tênis",
    abrangencia: "Internacional",
    resumo: "Melbourne, Paris, Londres e Nova York: quatro cidades e três pisos.",
    numeros: [
      { valor: "4", rotulo: "torneios" },
      { valor: "128", rotulo: "na chave de simples" },
      { valor: "7", rotulo: "vitórias até a taça" },
    ],
    imagem: "/imagens/competicoes/tenis.webp",
  },
];
