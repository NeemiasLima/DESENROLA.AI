import { ELIMINATORIAS, GRUPOS } from "./dados";
import type { JogoEliminatorio, Palpite } from "./tipos";

export const PALPITE_VAZIO: Palpite = { grupos: {}, vencedores: {} };

export const FASES = [
  { nome: "Oitavas", jogos: [49, 50, 53, 54, 51, 52, 55, 56] },
  { nome: "Quartas", jogos: [57, 58, 59, 60] },
  { nome: "Semifinais", jogos: [61, 62] },
  { nome: "Final", jogos: [64, 63] },
];

export const jogo = (numero: number): JogoEliminatorio => ELIMINATORIAS[numero - 49];

/** Quem ocupa uma vaga segundo o palpite; undefined enquanto está em aberto. */
export function naVaga(vaga: string, p: Palpite): string | undefined {
  const tipo = vaga[0];
  if (tipo !== "V" && tipo !== "P") return p.grupos[tipo]?.[Number(vaga[1]) - 1];
  const numero = Number(vaga.slice(1));
  const vencedor = vencedorDe(numero, p);
  if (tipo === "V" || !vencedor) return vencedor;
  return jogo(numero).vagas.map((v) => naVaga(v, p)).find((t) => t !== vencedor);
}

/** O vencedor só vale se ainda estiver no jogo: mudar um grupo limpa o caminho. */
export function vencedorDe(numero: number, p: Palpite): string | undefined {
  const escolhido = p.vencedores[numero];
  return escolhido && jogo(numero).vagas.some((v) => naVaga(v, p) === escolhido) ? escolhido : undefined;
}

/** Nome da vaga enquanto ninguém a ocupa. */
export function nomeDaVaga(vaga: string): string {
  if (vaga[0] === "V") return `Vence o jogo ${vaga.slice(1)}`;
  if (vaga[0] === "P") return `Perde o jogo ${vaga.slice(1)}`;
  return `${vaga[1]}º do Grupo ${vaga[0]}`;
}

/** Primeiro toque marca o 1º lugar, o segundo marca o 2º; tocar de novo desmarca. */
export function marcarNoGrupo(p: Palpite, letra: string, selecao: string): Palpite {
  const atuais = p.grupos[letra] ?? [];
  const novos = atuais.includes(selecao)
    ? atuais.filter((s) => s !== selecao)
    : atuais.length < 2
      ? [...atuais, selecao]
      : [atuais[0], selecao];
  return { ...p, grupos: { ...p.grupos, [letra]: novos } };
}

export const marcarVencedor = (p: Palpite, numero: number, selecao: string): Palpite => ({
  ...p,
  vencedores: { ...p.vencedores, [numero]: p.vencedores[numero] === selecao ? "" : selecao },
});

/** Preenche só o que falta, ao acaso. */
export function completar(p: Palpite, acaso: () => number = Math.random): Palpite {
  const novo: Palpite = { grupos: { ...p.grupos }, vencedores: { ...p.vencedores } };
  for (const { letra, selecoes } of GRUPOS) {
    const escolhidos = [...(novo.grupos[letra] ?? [])];
    while (escolhidos.length < 2) {
      const livres = selecoes.filter((s) => !escolhidos.includes(s.id));
      escolhidos.push(livres[Math.floor(acaso() * livres.length)].id);
    }
    novo.grupos[letra] = escolhidos;
  }
  for (const { numero, vagas } of ELIMINATORIAS) {
    if (!vencedorDe(numero, novo)) novo.vencedores[numero] = naVaga(vagas[acaso() < 0.5 ? 0 : 1], novo)!;
  }
  return novo;
}

/** Jogos do mata-mata que uma vaga de grupo percorre até a final. */
export function caminhoDe(vaga: string): { jogo: JogoEliminatorio; rival: string }[] {
  const passos: { jogo: JogoEliminatorio; rival: string }[] = [];
  let atual: string | undefined = vaga;
  while (atual) {
    const j: JogoEliminatorio | undefined = ELIMINATORIAS.find((e) => e.vagas.includes(atual as string));
    if (!j) break;
    passos.push({ jogo: j, rival: j.vagas[j.vagas[0] === atual ? 1 : 0] });
    atual = `V${j.numero}`;
  }
  return passos;
}

/** Confere um palpite guardado no navegador antes de usar. */
export function lerPalpite(texto: string | null): Palpite {
  try {
    const p = JSON.parse(texto ?? "") as Partial<Palpite>;
    const grupos: Palpite["grupos"] = {};
    for (const { letra, selecoes } of GRUPOS) {
      const lista = p.grupos?.[letra];
      if (Array.isArray(lista)) grupos[letra] = lista.filter((s) => selecoes.some((x) => x.id === s)).slice(0, 2);
    }
    const vencedores: Palpite["vencedores"] = {};
    for (const { numero } of ELIMINATORIAS) {
      const v = p.vencedores?.[numero];
      if (typeof v === "string") vencedores[numero] = v;
    }
    return { grupos, vencedores };
  } catch {
    return PALPITE_VAZIO;
  }
}
