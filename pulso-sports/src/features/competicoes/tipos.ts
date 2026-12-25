export type LinhaDaTabela = { nome: string; valor?: string };
export type Artilheiro = { nome: string; time: string; gols: number; foto?: string };

export type Competicao = {
  id: string;
  nome: string;
  modalidade: string;
  abrangencia: "Nacional" | "Internacional";
  resumo: string;
  sobre: string;
  imagem: string;
  alt: string;
  tabela?: { titulo: string; unidade?: string; linhas: LinhaDaTabela[] };
  artilharia: Artilheiro[];
  atualizada?: string;
  fonte?: { nome: string; url: string };
};
