/**
 * Configuração central do site: marca, navegação, endereço e créditos.
 * Nada aqui é segredo. Chaves e credenciais ficam em variáveis de ambiente.
 */
export const site = {
  nome: "Pulso Sports",
  slogan: "O esporte tem um pulso.",
  assinatura: "Informação. Emoção. Esporte.",
  descricao:
    "Futebol, basquete, Fórmula 1 e os outros esportes explicados por quem vive a redação. Notícias, jogos, competições e a programação da Pulso Sports.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /** Endereço real, usado só como referência de localização da sede fictícia. */
  endereco: {
    linha1: "Avenida Paulista, 2073",
    linha2: "Bela Vista, São Paulo, SP",
    cep: "01311-300",
    mapa: "https://www.google.com/maps/search/?api=1&query=Avenida+Paulista+2073+S%C3%A3o+Paulo",
  },

  /**
   * Perfis da Pulso Sports. Só aparecem no site quando têm endereço:
   * enquanto não existirem, ligar para um usuário de terceiros seria um erro.
   */
  redes: [] as { nome: string; url: string }[],
};

export type ItemNavegacao = { rotulo: string; ancora: string };

/** Na etapa da homepage a navegação é por âncora; as rotas entram na etapa 5. */
export const navegacao: ItemNavegacao[] = [
  { rotulo: "Notícias", ancora: "noticias" },
  { rotulo: "Jogos", ancora: "jogos" },
  { rotulo: "Competições", ancora: "competicoes" },
  { rotulo: "Programação", ancora: "programacao" },
  { rotulo: "Equipe", ancora: "equipe" },
  { rotulo: "Vídeos", ancora: "videos" },
];

/** Dados públicos conferidos em agenciapublikkar.com.br em dezembro de 2026. */
export const publikkar = {
  nome: "Agência Publikkar",
  descricao: "Marketing Digital & Inovação",
  site: "https://agenciapublikkar.com.br/",
  endereco: ["Rua dos Rouxinóis, 370", "Jardim Primavera 1, Resende, RJ"],
  mapa: "https://www.google.com/maps/search/?api=1&query=Rua+dos+Rouxin%C3%B3is+370+Jardim+Primavera+1+Resende+RJ",
  telefone: { rotulo: "(24) 98804-5722", url: "https://wa.me/5524988045722" },
  email: "contato@agenciapublikkar.com.br",
  redes: [
    { nome: "Instagram", url: "https://www.instagram.com/agencia.publikkar/" },
    { nome: "Facebook", url: "https://www.facebook.com/agenciapublikkar" },
    { nome: "Pinterest", url: "https://br.pinterest.com/publikkar/" },
  ],
};
