export const TIPOS_DE_VIDEO = ["Melhores momentos", "Entrevista", "Análise", "Reportagem", "Programa", "Especial"] as const;

export type Video = {
  id: string;
  titulo: string;
  tipo: string;
  sinopse: string;
  imagem: string;
  alt: string;
  /** Endereço do vídeo. YouTube e Vimeo abrem no site; os outros, na origem. */
  url: string;
  data: string;
};
