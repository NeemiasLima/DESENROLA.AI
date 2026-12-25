import { TIMES } from "./times";
import type { Time } from "./tipos";

/** Acha o time pelo nome curto ou oficial, para mostrar o escudo em tabelas. */
export const timePorNome = (nome: string): Time | undefined =>
  TIMES[nome] ?? Object.entries(TIMES).find(([oficial, t]) => t.nome === nome || oficial.startsWith(nome))?.[1];
