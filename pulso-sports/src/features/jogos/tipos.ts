export const MODALIDADES = ["Futebol", "Basquete", "Vôlei"] as const;
export type Modalidade = (typeof MODALIDADES)[number];

export type Time = {
  nome: string;
  sigla: string;
  cor: string;
  /** Desenho interno do brasão. */
  marca: "faixa" | "listras" | "chevron" | "sol" | "onda" | "metades";
};

export type Jogo = {
  id: string;
  /** Dias a partir de hoje: a demonstração nunca fica vencida. */
  emDias: number;
  hora: string;
  duracaoMin: number;
  modalidade: Modalidade;
  competicao: string;
  casa: Time;
  fora: Time;
  local: string;
  nota: string;
  /** Placar de demonstração, exibido só depois do fim do jogo. */
  placar: [number, number];
};

export type Situacao = "agendado" | "em andamento" | "encerrado";
