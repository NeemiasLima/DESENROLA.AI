export const CATEGORIAS = ["Futebol", "Basquete", "Fórmula 1", "Outros esportes"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export type Noticia = {
  slug: string;
  categoria: Categoria;
  formato: "Guia" | "Explica" | "Análise";
  titulo: string;
  linhaFina: string;
  imagem: string;
  alt: string;
  data: string;
  minutos: number;
  autor: string; // id do profissional
  destaque?: 1 | 2 | 3;
  corpo: string[];
  fontes?: { nome: string; url: string }[];
};
