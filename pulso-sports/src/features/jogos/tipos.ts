/** Sem nome quando a foto chegou sem a identificação. */
export type Atleta = { nome?: string; foto: string };

export type Time = {
  nome: string;
  /** Cor de fundo do time na faixa do jogo. */
  cor: string;
  /** Arquivo em /imagens/escudos, ou caminho completo começando com barra. */
  escudo?: string;
  estadio?: string;
  /** Foto do estádio, para o fundo do cartão. */
  foto?: string;
  /** Nome completo, para buscas em outros sites. */
  oficial?: string;
  /** Atleta do elenco atual; a foto sem fundo fica em /imagens/recortes. */
  jogador?: Atleta;
  /** Vários do mesmo time: um por partida, em rodízio. */
  elenco?: Atleta[];
  /** Atleta da base: só aparece nos jogos da Copinha. */
  naCopinha?: Atleta;
};

/** Registro bruto, como vem da base aberta ou do cadastro manual. */
export type RegistroDeJogo = {
  competicao: string;
  rodada?: number | null;
  /** Número oficial do jogo, em ligas sem rodada. */
  numero?: number;
  inicio: string;
  /** A data é a prevista na tabela e a hora ainda não saiu. */
  a_definir?: boolean;
  /** Último dia possível, quando a tabela dá um intervalo: 2027-01-28. */
  ate?: string | null;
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
  aDefinir?: boolean;
  ate?: string;
  casa: Time;
  fora: Time;
  local?: string;
  transmissao?: string;
  destaque?: string;
  selo?: string;
  placar?: number[];
  /** Liga que só aparece na agenda: fora do destaque e da faixa de placar. */
  extra?: boolean;
  /** Só durante o jogo: placar do momento e minuto. */
  vivo?: { placar: number[]; tempo: string };
};

export type Situacao = "agendado" | "em andamento" | "encerrado";
