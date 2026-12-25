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

/** Como Promise.all, com no máximo `tamanho` tarefas ao mesmo tempo. */
export async function emLotes<T, R>(itens: T[], tamanho: number, tarefa: (item: T) => Promise<R>): Promise<R[]> {
  const saida: R[] = new Array(itens.length);
  let proximo = 0;
  await Promise.all(
    Array.from({ length: Math.min(tamanho, itens.length) }, async () => {
      while (proximo < itens.length) {
        const i = proximo++;
        saida[i] = await tarefa(itens[i]);
      }
    }),
  );
  return saida;
}
