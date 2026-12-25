export type Competicao = {
  id: string;
  nome: string;
  modalidade: string;
  abrangencia: "Nacional" | "Internacional";
  resumo: string;
  numeros: { valor: string; rotulo: string }[];
  imagem: string;
};
