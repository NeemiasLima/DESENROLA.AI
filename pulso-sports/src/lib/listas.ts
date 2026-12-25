/** Listas simples guardadas como texto: um item por linha, campos com "|". */
export const linhas = (texto: string): string[][] =>
  texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|").map((c) => c.trim()));

export const paragrafos = (texto: string): string[] =>
  texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const emLinhas = (itens: (string | undefined)[][]): string =>
  itens.map((i) => i.map((c) => c ?? "").join(" | ").replace(/[\s|]+$/, "")).join("\n");
