import type { Competicao } from "@/features/competicoes/tipos";
import { timePorNome } from "./escudos";
import type { Jogo, Time } from "./tipos";

export type Resultado = "V" | "E" | "D";
export type Numeros = { posicao?: number; grupo?: string; valores: Record<string, string>; ultimos: Resultado[] };
export type Confronto = { casa: Numeros; fora: Numeros };

const DIA = 86_400_000;
const nomeDe = (t: Time) => t.oficial ?? t.nome;

/** Identidade do jogo igual no servidor e no navegador, onde o id é só a posição. */
export const chaveDoConfronto = (j: Pick<Jogo, "competicao" | "casa" | "fora">) => `${j.competicao}|${nomeDe(j.casa)}|${nomeDe(j.fora)}`;

/**
 * Tabela e últimos cinco resultados dos dois times, para os jogos dos próximos dias.
 * Tudo sai dos dados do site: quem não tem tabela mostra só os resultados.
 */
export function montarConfrontos(jogos: Jogo[], competicoes: Competicao[]): Record<string, Confronto> {
  const agora = Date.now();
  const tabelas = new Map<string, Map<Time | undefined, Omit<Numeros, "ultimos">>>();
  for (const c of competicoes) {
    const linhas = new Map<Time | undefined, Omit<Numeros, "ultimos">>();
    for (const g of c.tabela?.grupos ?? []) {
      for (const l of g.linhas) {
        linhas.set(timePorNome(l.nome), { posicao: l.posicao, grupo: g.nome, valores: Object.fromEntries(g.colunas.slice(1).map((n, i) => [n, l.valores[i] ?? ""])) });
      }
    }
    tabelas.set(c.nome, linhas);
  }

  const numeros = (time: Time, competicao: string, antes: number): Numeros => {
    const nome = nomeDe(time);
    const ultimos = jogos
      .filter((j) => j.placar && j.competicao === competicao && j.inicio < antes && j.inicio > antes - 150 * DIA && (nomeDe(j.casa) === nome || nomeDe(j.fora) === nome))
      .slice(-5)
      .map((j): Resultado => {
        const [a, b] = nomeDe(j.casa) === nome ? j.placar! : [...j.placar!].reverse();
        return a > b ? "V" : a < b ? "D" : "E";
      });
    return { valores: {}, ...tabelas.get(competicao)?.get(timePorNome(nome)), ultimos };
  };

  return Object.fromEntries(
    jogos
      .filter((j) => !j.placar && !j.aDefinir && j.inicio > agora - DIA / 4 && j.inicio < agora + 3 * DIA)
      .map((j) => [chaveDoConfronto(j), { casa: numeros(j.casa, j.competicao, j.inicio), fora: numeros(j.fora, j.competicao, j.inicio) }]),
  );
}
