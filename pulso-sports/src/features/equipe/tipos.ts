export type Profissional = {
  id: string;
  nome: string;
  cargo: string;
  area: "Apresentação" | "Narração" | "Comentário" | "Reportagem" | "Correspondência";
  especialidade: string;
  bio: string;
  programa: string;
  imagem: string;
  /** Posição na foto do grupo, em % da largura e da altura. */
  noGrupo: { x: number; largura: number; topo: number };
};
