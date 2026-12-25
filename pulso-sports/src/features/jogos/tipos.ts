export type Time = {
  nome: string;
  /** Cor de fundo do time na faixa do jogo. */
  cor: string;
  /** Arquivo em /imagens/escudos. */
  escudo?: string;
  estadio?: string;
  /** Atleta do elenco atual; a foto sem fundo fica em /imagens/recortes. */
  jogador?: { nome: string; foto: string };
};

/** Registro bruto, como vem da base aberta ou do cadastro manual. */
export type RegistroDeJogo = {
  competicao: string;
  rodada?: number | null;
  inicio: string;
  casa: string;
  fora: string;
  placar?: number[];
  transmissao?: string | null;
  local?: string | null;
  destaque?: string | null;
  /** Etiqueta curta ao lado do canal, como "Dérbi". */
  selo?: string | null;
};

export type Jogo = {
  id: string;
  competicao: string;
  modalidade: string;
  rodada?: number;
  /** Instante do início, em UTC. */
  inicio: number;
  casa: Time;
  fora: Time;
  local?: string;
  transmissao?: string;
  destaque?: string;
  selo?: string;
  placar?: number[];
  /** Fotos dos estádios de cada lado, quando existem. */
  fotoCasa?: string;
  fotoFora?: string;
  links: { nome: string; url: string }[];
};

export type Situacao = "agendado" | "em andamento" | "encerrado";
