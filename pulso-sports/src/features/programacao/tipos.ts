export type Programa = {
  inicio: string;
  fim: string;
  nome: string;
  descricao: string;
  apresentador?: string; // id do profissional
  tipo: "Ao vivo" | "Gravado" | "Especial" | "Reprise";
};

export type Grade = { semana: Programa[]; fimDeSemana: Programa[] };
