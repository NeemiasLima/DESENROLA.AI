import type { Jogo, Time } from "./tipos";

/**
 * A temporada inteira passa de 2.500 jogos. Para a página não pesar, cada um
 * viaja como uma linha curta e times e competições vão uma vez só.
 */
type Extras = Partial<Pick<Jogo, "local" | "transmissao" | "destaque" | "selo" | "placar" | "aDefinir" | "ate" | "extra">>;
type Linha = [competicao: number, rodada: number, minuto: number, casa: number, fora: number, extras?: Extras];

export type Pacote = {
  geradoEm: number;
  times: Time[];
  competicoes: { nome: string; modalidade: string }[];
  jogos: Linha[];
};

export function empacotar(jogos: Jogo[], geradoEm = Date.now()): Pacote {
  const times: Time[] = [];
  const competicoes: Pacote["competicoes"] = [];
  const vistos = new Map<string, number>();
  const indice = <T,>(lista: T[], chave: string, item: T) => {
    if (!vistos.has(chave)) vistos.set(chave, lista.push(item) - 1);
    return vistos.get(chave)!;
  };
  const linhas = jogos.map((j): Linha => {
    const extras: Extras = {};
    if (j.local) extras.local = j.local;
    if (j.transmissao) extras.transmissao = j.transmissao;
    if (j.destaque) extras.destaque = j.destaque;
    if (j.selo) extras.selo = j.selo;
    if (j.placar) extras.placar = j.placar;
    if (j.aDefinir) extras.aDefinir = true;
    if (j.ate) extras.ate = j.ate;
    if (j.extra) extras.extra = true;
    const linha: Linha = [
      indice(competicoes, `c|${j.competicao}`, { nome: j.competicao, modalidade: j.modalidade }),
      j.rodada ?? 0,
      j.inicio / 60_000,
      indice(times, `t|${j.casa.oficial ?? j.casa.nome}|${j.casa.jogador?.foto}`, j.casa),
      indice(times, `t|${j.fora.oficial ?? j.fora.nome}|${j.fora.jogador?.foto}`, j.fora),
    ];
    if (Object.keys(extras).length) linha.push(extras);
    return linha;
  });
  return { geradoEm, times, competicoes, jogos: linhas };
}

/** O mesmo pacote alimenta várias seções da página: abre uma vez só. */
const abertos = new WeakMap<Pacote, Jogo[]>();

export function abrir(pacote: Pacote): Jogo[] {
  let jogos = abertos.get(pacote);
  if (!jogos) {
    jogos = pacote.jogos.map(([c, rodada, minuto, casa, fora, extras], i) => ({
      id: String(i),
      competicao: pacote.competicoes[c].nome,
      modalidade: pacote.competicoes[c].modalidade,
      rodada: rodada || undefined,
      inicio: minuto * 60_000,
      casa: pacote.times[casa],
      fora: pacote.times[fora],
      local: pacote.times[casa].estadio,
      ...extras,
    }));
    abertos.set(pacote, jogos);
  }
  return jogos;
}
