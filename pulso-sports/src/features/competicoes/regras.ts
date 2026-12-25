import { linhas } from "@/lib/listas";
import type { Classificacao, Competicao, GrupoDaTabela, RegistroDeCompeticao, Zona } from "./tipos";

const CORES = ["#f5d400", "#ffffff", "#8c8c8c", "#5a5a5a"];
const REBAIXAMENTO = "#e5484d";

/** "1-5,16 Libertadores" vira o nome da zona e as posições que ela cobre. */
function lerZonas(texto: string): { zonas: Zona[]; zonaDe: Map<number, number> } {
  const zonas: Zona[] = [];
  const zonaDe = new Map<number, number>();
  for (const [linha] of linhas(texto)) {
    const partes = /^([\d,\s-]*\d)\s+(.+)$/.exec(linha);
    if (!partes) continue;
    const indice = zonas.length;
    zonas.push({ nome: partes[2], cor: /rebaix/i.test(partes[2]) ? REBAIXAMENTO : (CORES[indice] ?? CORES[3]) });
    for (const faixa of partes[1].split(",")) {
      const [de, ate = de] = faixa.trim().split("-").map(Number);
      for (let p = de; p <= Math.min(ate, 200); p++) zonaDe.set(p, indice);
    }
  }
  return { zonas, zonaDe };
}

/** "## " abre um grupo, "# " dá nome às colunas e o resto são as linhas. */
export function lerClassificacao(titulo: string, texto: string, zonasEmTexto = ""): Classificacao | undefined {
  const { zonas, zonaDe } = lerZonas(zonasEmTexto);
  const grupos: GrupoDaTabela[] = [];
  const atual = () => {
    if (!grupos.length) grupos.push({ colunas: [], linhas: [] });
    return grupos[grupos.length - 1];
  };
  for (const [nome, ...valores] of linhas(texto)) {
    if (nome.startsWith("## ")) grupos.push({ nome: nome.slice(3), colunas: [], linhas: [] });
    else if (nome.startsWith("# ")) atual().colunas = [nome.slice(2), ...valores];
    else {
      const g = atual();
      const posicao = g.linhas.length + 1;
      g.linhas.push({ posicao, nome, valores, zona: zonaDe.get(posicao) });
    }
  }
  const comLinhas = grupos.filter((g) => g.linhas.length);
  return comLinhas.length ? { titulo, grupos: comLinhas, zonas } : undefined;
}

export const montarCompeticao = (r: RegistroDeCompeticao): Competicao => ({
  id: r.id,
  nome: r.nome,
  modalidade: r.modalidade,
  abrangencia: r.abrangencia,
  resumo: r.resumo,
  sobre: r.sobre,
  imagem: r.imagem,
  alt: r.alt,
  tabela: lerClassificacao(r.tabela_titulo ?? "Classificação", r.linhas ?? "", r.zonas ?? ""),
  artilharia: linhas(r.artilharia ?? "").map(([nome, time = "", gols, foto]) => ({ nome, time, gols: Number(gols) || 0, foto })),
  artilhariaTitulo: r.artilharia_titulo || "Artilharia",
  artilhariaMedida: r.artilharia_medida || "gols",
  atualizada: r.atualizada ?? undefined,
  fonte: r.fonte_nome && r.fonte_url ? { nome: r.fonte_nome, url: r.fonte_url } : undefined,
});
