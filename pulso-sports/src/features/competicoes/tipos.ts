export type Zona = { nome: string; cor: string };
export type LinhaDaTabela = { posicao: number; nome: string; valores: string[]; zona?: number };
export type GrupoDaTabela = { nome?: string; colunas: string[]; linhas: LinhaDaTabela[] };
export type Classificacao = { titulo: string; grupos: GrupoDaTabela[]; zonas: Zona[] };

export type Artilheiro = { nome: string; time: string; gols: number; foto?: string };

/** Como a competição é guardada: listas em texto, iguais às do painel. */
export type RegistroDeCompeticao = {
  id: string;
  nome: string;
  modalidade: string;
  abrangencia: "Nacional" | "Internacional";
  resumo: string;
  sobre: string;
  imagem: string;
  alt: string;
  tabela_titulo?: string | null;
  linhas?: string;
  zonas?: string;
  artilharia?: string;
  /** "Cestinhas", "Vitórias"; sem isso, "Artilharia". */
  artilharia_titulo?: string | null;
  /** O que o número conta; sem isso, "gols". */
  artilharia_medida?: string | null;
  atualizada?: string | null;
  fonte_nome?: string | null;
  fonte_url?: string | null;
};

export type Competicao = Pick<
  RegistroDeCompeticao,
  "id" | "nome" | "modalidade" | "abrangencia" | "resumo" | "sobre" | "imagem" | "alt"
> & {
  tabela?: Classificacao;
  artilharia: Artilheiro[];
  artilhariaTitulo: string;
  artilhariaMedida: string;
  atualizada?: string;
  fonte?: { nome: string; url: string };
};
