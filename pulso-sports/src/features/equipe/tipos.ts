export type Profissional = {
  id: string;
  nome: string;
  cargo: string;
  area: string;
  especialidade: string;
  bio: string;
  programa: string;
  imagem: string;
};

/** Posição de cada rosto na foto da abertura, em % da largura e da altura. */
export type LugarNaFoto = { id: string; x: number; largura: number; topo: number };
