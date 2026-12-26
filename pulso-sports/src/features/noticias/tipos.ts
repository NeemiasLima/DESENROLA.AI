export type Noticia = {
  slug: string;
  categoria: string;
  /** Competição ligada à notícia (id). */
  competicao?: string;
  titulo: string;
  linhaFina: string;
  /** Data do fato ou da última atualização. */
  data: string;
  imagem: string;
  alt: string;
  credito: { texto: string; url: string };
  destaque?: 1 | 2 | 3;
  corpo: string[];
  fontes: { nome: string; url: string }[];
  /** Notícia de outro veículo: o cartão abre este endereço. */
  externo?: string;
  /** Quem assina, quando não é a redação. */
  autor?: string;
};
