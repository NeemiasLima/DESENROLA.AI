export type Competicao = {
  id: string;
  nome: string;
  modalidade: string;
  resumo: string;
  imagem: string;
  alt: string;
  tabela: {
    titulo: string;
    unidade?: string;
    linhas: { nome: string; valor?: string }[];
    atualizada: string;
    fonte: { nome: string; url: string };
  };
};
