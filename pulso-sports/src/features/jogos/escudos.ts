import { SELECOES_DE_2026 } from "./selecoes";
import { TIMES } from "./times";
import type { Time } from "./tipos";

/** Equipes que aparecem só na artilharia. */
const SO_NA_ARTILHARIA: Record<string, Time> = {
  Mercedes: { nome: "Mercedes", cor: "#0b6b60" },
  "Red Bull": { nome: "Red Bull", cor: "#1b2a6b" },
  McLaren: { nome: "McLaren", cor: "#a84a00" },
  Ferrari: { nome: "Ferrari", cor: "#a80f1c" },
};

/** Acha o time pelo nome curto ou oficial, para mostrar o escudo em tabelas. */
export const timePorNome = (nome: string): Time | undefined =>
  !nome ? undefined : TIMES[nome] ?? SELECOES_DE_2026[nome] ?? SO_NA_ARTILHARIA[nome] ?? Object.entries(TIMES).find(([oficial, t]) => t.nome === nome || oficial.startsWith(nome))?.[1];
