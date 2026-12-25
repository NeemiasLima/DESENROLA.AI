import { TIMES } from "./times";
import type { Time } from "./tipos";

/** Seleções e equipes que aparecem só na artilharia. */
const SO_NA_ARTILHARIA: Record<string, Time> = {
  "Japão": { nome: "Japão", cor: "#1b2a6b", escudo: "/imagens/bandeiras/jp.webp" },
  "França": { nome: "França", cor: "#1b3a8f", escudo: "/imagens/bandeiras/fr.webp" },
  "Países Baixos": { nome: "Países Baixos", cor: "#b34700", escudo: "/imagens/bandeiras/nl.webp" },
  Alemanha: { nome: "Alemanha", cor: "#3a3a3a", escudo: "/imagens/bandeiras/de.webp" },
  "Suécia": { nome: "Suécia", cor: "#0b4f8a", escudo: "/imagens/bandeiras/se.webp" },
  Mercedes: { nome: "Mercedes", cor: "#0b6b60" },
  "Red Bull": { nome: "Red Bull", cor: "#1b2a6b" },
  McLaren: { nome: "McLaren", cor: "#a84a00" },
  Ferrari: { nome: "Ferrari", cor: "#a80f1c" },
};

/** Acha o time pelo nome curto ou oficial, para mostrar o escudo em tabelas. */
export const timePorNome = (nome: string): Time | undefined =>
  !nome ? undefined : TIMES[nome] ?? SO_NA_ARTILHARIA[nome] ?? Object.entries(TIMES).find(([oficial, t]) => t.nome === nome || oficial.startsWith(nome))?.[1];
