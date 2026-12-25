/** Remove acentos e caixa, para a busca achar "formula" em "Fórmula". */
export const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
