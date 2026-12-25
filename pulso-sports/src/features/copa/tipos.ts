export type Sede = { cidade: string; estadio: string };
export type Selecao = { id: string; nome: string; bandeiras: string[] };
export type Grupo = { letra: string; selecoes: Selecao[] };
export type JogoDeGrupo = { numero: number; inicio: string; casa: string; fora: string; sede: string };
export type JogoEliminatorio = { numero: number; inicio: string; vagas: [string, string]; sede: string };

/** O palpite de quem usa a página: 1º e 2º de cada grupo e quem vence cada jogo. */
export type Palpite = {
  grupos: Record<string, string[]>;
  vencedores: Record<number, string>;
};
