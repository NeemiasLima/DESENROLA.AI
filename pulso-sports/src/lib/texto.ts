/** Remove acentos e caixa, para a busca achar "formula" em "Fórmula". */
export const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** "Fórmula 1" vira "formula-1". */
export const paraSlug = (texto: string) =>
  normalizar(texto)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
