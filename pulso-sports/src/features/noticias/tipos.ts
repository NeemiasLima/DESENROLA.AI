export const CATEGORIAS = ["Futebol", "Basquete", "Fórmula 1", "Tênis", "Vôlei"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export type Noticia = {
  slug: string;
  categoria: Categoria;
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
};
