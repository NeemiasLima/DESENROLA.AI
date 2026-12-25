export type Programa = {
  inicio: string;
  fim: string;
  nome: string;
  descricao: string;
  apresentador?: string | null; // id do profissional
  /** Ao vivo, Gravado, Especial ou Reprise. */
  tipo: string;
};

export type Grade = { semana: Programa[]; fimDeSemana: Programa[] };
