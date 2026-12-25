import type { LugarNaFoto, Profissional } from "./tipos";

/** Todos os profissionais são personagens fictícios, com imagens geradas por IA. */
export const equipe: Profissional[] = [
  {
    id: "yumi",
    nome: "Yumi Tachibana",
    cargo: "Repórter de automobilismo",
    area: "Reportagem",
    especialidade: "Fórmula 1 e engenharia de corrida",
    bio: "Engenheira mecânica de formação, cobre a Fórmula 1 e as categorias de base.",
    programa: "Paddock",
    imagem: "/imagens/equipe/yumi.webp",
  },
  {
    id: "otavio",
    nome: "Otávio Brandt",
    cargo: "Narrador titular",
    area: "Narração",
    especialidade: "Futebol e grandes finais",
    bio: "Começou no rádio e narra os jogos da faixa Pulso Ao Vivo.",
    programa: "Pulso Ao Vivo",
    imagem: "/imagens/equipe/otavio.webp",
  },
  {
    id: "caio",
    nome: "Caio Ferrante",
    cargo: "Comentarista tático",
    area: "Comentário",
    especialidade: "Análise de jogo e dados",
    bio: "Ex-analista de desempenho. Apresenta a Prancheta e comenta as transmissões de futebol.",
    programa: "Prancheta",
    imagem: "/imagens/equipe/caio.webp",
  },
  {
    id: "dandara",
    nome: "Dandara Nogueira",
    cargo: "Âncora e editora-chefe",
    area: "Apresentação",
    especialidade: "Jornalismo esportivo e entrevistas",
    bio: "Dirige a redação e apresenta o Primeiro Pulso, de segunda a sexta.",
    programa: "Primeiro Pulso",
    imagem: "/imagens/equipe/dandara.webp",
  },
  {
    id: "raul",
    nome: "Raul Montenegro",
    cargo: "Correspondente e colunista",
    area: "Correspondência",
    especialidade: "História do esporte e bastidores",
    bio: "Cobriu Copas e Olimpíadas por quatro décadas. Apresenta o Último Apito.",
    programa: "Último Apito",
    imagem: "/imagens/equipe/raul.webp",
  },
  {
    id: "lia",
    nome: "Lia Marins",
    cargo: "Repórter de campo",
    area: "Reportagem",
    especialidade: "Vôlei, surfe e esportes olímpicos",
    bio: "Faz a cobertura de quadra e praia e apresenta o Fora do Eixo.",
    programa: "Fora do Eixo",
    imagem: "/imagens/equipe/lia.webp",
  },
];

/** A foto do grupo é fixa, então estas posições não vão para o banco. */
export const lugaresNaFoto: LugarNaFoto[] = [
  { id: "yumi", x: 13, largura: 17, topo: 9 },
  { id: "otavio", x: 27, largura: 13, topo: 4 },
  { id: "caio", x: 40.5, largura: 14, topo: 4 },
  { id: "dandara", x: 55, largura: 16, topo: 0 },
  { id: "raul", x: 71, largura: 14, topo: 4 },
  { id: "lia", x: 85.5, largura: 16, topo: 9 },
];
