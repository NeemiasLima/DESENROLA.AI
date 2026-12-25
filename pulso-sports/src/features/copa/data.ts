const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2027-06-24T16:00" vira "24 jun, 16h". */
export function quando(inicio: string): string {
  const [data, hora] = inicio.split("T");
  const [, mes, dia] = data.split("-").map(Number);
  const [h, m] = hora.split(":");
  return `${dia} ${MESES[mes - 1]}, ${Number(h)}h${m === "00" ? "" : m}`;
}
