export type Time = {
  nome: string;
  /** Cor de fundo do time na faixa do jogo. */
  cor: string;
  /** Arquivo em /imagens/escudos. */
  escudo?: string;
  estadio?: string;
  /** Atleta do elenco atual; a foto fica em /imagens/jogadores. */
  jogador?: { nome: string; foto: string };
};

/** Registro bruto, como vem da base aberta ou do cadastro manual. */
export type RegistroDeJogo = {
  competicao: string;
  rodada?: number;
  inicio: string;
  casa: string;
  fora: string;
  placar?: number[];
  transmissao?: string;
  local?: string;
  destaque?: string;
  /** Etiqueta curta ao lado do canal, como "Dérbi". */
  selo?: string;
};

export type Jogo = {
  id: string;
  competicao: string;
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
