export type Video = {
  id: string;
  titulo: string;
  tipo: "Entrevista" | "Análise" | "Reportagem" | "Especial";
  sinopse: string;
  imagem: string;
  alt: string;
  profissional: string;
  /**
   * Preencha para publicar. Sem fonte, o site mostra a ficha do vídeo e avisa
   * que ele ainda não está disponível, em vez de fingir um player.
   */
  fonte?: { provedor: "youtube" | "vimeo"; id: string };
};
