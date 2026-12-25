export type ItemNavegacao = { rotulo: string; href: string };

export const navegacao: ItemNavegacao[] = [
  { rotulo: "Jogos", href: "/jogos" },
  { rotulo: "Notícias", href: "/noticias" },
  { rotulo: "Competições", href: "/competicoes" },
  { rotulo: "Artilharia", href: "/artilharia" },
  { rotulo: "Vídeos", href: "/videos" },
  { rotulo: "Programação", href: "/programacao" },
  { rotulo: "Equipe", href: "/equipe" },
];

export const navegacaoInstitucional: ItemNavegacao[] = [
  { rotulo: "Sobre a Pulso", href: "/sobre" },
  { rotulo: "Contato", href: "/contato" },
];
