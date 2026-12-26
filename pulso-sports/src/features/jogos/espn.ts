import { TIMES } from "./times";

/**
 * Placares da ESPN: serviço aberto, mas não oficial, que pode mudar sem aviso.
 * Se ele sair do ar, o site segue com as tabelas gravadas. Para trocar de
 * fornecedor, basta este arquivo devolver a mesma lista de PartidaLida.
 */
const ENDERECO = "https://site.api.espn.com/apis";

/** Lança erro quando a ESPN falha, para quem guarda a resposta não guardar o vazio. */
async function pedir<T>(caminho: string): Promise<T> {
  const resposta = await fetch(`${ENDERECO}/${caminho}`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!resposta.ok) throw new Error(`ESPN respondeu ${resposta.status} em ${caminho}`);
  return resposta.json() as Promise<T>;
}

export const LIGAS: Record<string, string> = {
  "Premier League": "soccer/eng.1",
  LaLiga: "soccer/esp.1",
  "Champions League": "soccer/uefa.champions",
  NBA: "basketball/nba",
  "Brasileirão": "soccer/bra.1",
  Paulista: "soccer/bra.camp.paulista",
  Carioca: "soccer/bra.camp.carioca",
  Mineiro: "soccer/bra.camp.mineiro",
  "Gaúcho": "soccer/bra.camp.gaucho",
  "Copa Feminina 2027": "soccer/fifa.wwc",
};

/** Ligas que só entram na agenda: sem tabela, artilharia nem foto própria no site. */
export const EXTRAS: Record<string, { liga: string; modalidade: string }> = Object.fromEntries(
  (
    [
      ["Championship", "soccer/eng.2"], ["League One", "soccer/eng.3"], ["Série A da Itália", "soccer/ita.1"], ["Série B da Itália", "soccer/ita.2"],
      ["Bundesliga", "soccer/ger.1"], ["Ligue 1", "soccer/fra.1"], ["Liga Portugal", "soccer/por.1"], ["Holandês", "soccer/ned.1"],
      ["Escocês", "soccer/sco.1"], ["Belga", "soccer/bel.1"], ["Turco", "soccer/tur.1"], ["Liga Saudita", "soccer/ksa.1"],
      ["MLS", "soccer/usa.1"], ["Liga MX", "soccer/mex.1"], ["Argentino", "soccer/arg.1"], ["Australiano", "soccer/aus.1"],
      ["Europa League", "soccer/uefa.europa"], ["Conference League", "soccer/uefa.europa.conf"], ["Libertadores", "soccer/conmebol.libertadores"],
      ["Sul-Americana", "soccer/conmebol.sudamericana"], ["Copa do Brasil", "soccer/bra.copa_do_brazil"], ["Série B", "soccer/bra.2"],
      ["NFL", "football/nfl", "Futebol americano"], ["NHL", "hockey/nhl", "Hóquei"],
    ] as const
  ).map(([nome, liga, modalidade = "Futebol"]) => [nome, { liga, modalidade }]),
);

const ligaDe = (competicao: string) => LIGAS[competicao] ?? EXTRAS[competicao]?.liga;

/** Nome na ESPN → chave do time no site, quando não são parecidos. */
const APELIDOS: Record<string, string> = {
  "Racing Santander": "Real Racing Club de Santander", Deportivo: "RC Deportivo La Coruña", "Real Betis": "Real Betis Balompié",
  "VfB Stuttgart": "Stuttgart", "Shakhtar Donetsk": "Shakhtar", "Bayern Munich": "Bayern München", "Bodo/Glimt": "Bodø/Glimt",
  "Feyenoord Rotterdam": "Feyenoord", Internazionale: "Inter", "LASK Linz": "LASK", "AS Roma": "Roma", "Paris Saint-Germain": "Paris",
  "Borussia Dortmund": "B. Dortmund", "PSV Eindhoven": "PSV", "Slavia Prague": "Slavia Praha", "Viking FK": "Viking", "Sabah FK": "Sabah",
  "LA Clippers": "Los Angeles Clippers", "Red Bull Bragantino": "Bragantino", "Vasco da Gama": "Vasco",
  "Primavera SP": "Primavera", "São Bernardo FC": "São Bernardo", "AE Velo Clube": "Velo Clube", "CA Juventus": "Juventus", Boavista: "Boavista-RJ", "Americano Campos": "Americano",
  Itabirito: "Minas do Sul", "América Mineiro": "América-MG", Athletic: "Athletic-MG", Ypiranga: "Ypiranga-RS", "Caxias do Sul": "Caxias",
  Brazil: "Brasil", "New Zealand": "Nova Zelândia", Denmark: "Dinamarca", England: "Inglaterra", Morocco: "Marrocos", "North Korea": "Coreia do Norte",
  Italy: "Itália", Spain: "Espanha", Malawi: "Malaui", Germany: "Alemanha", France: "França", Iceland: "Islândia", Cameroon: "Camarões",
  "South Korea": "Coreia do Sul", Norway: "Noruega", Netherlands: "Países Baixos", Algeria: "Argélia", Japan: "Japão", "United States": "Estados Unidos",
  Philippines: "Filipinas", "Republic of Ireland": "Irlanda", Sweden: "Suécia",
};

export const simples = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ")
    .replace(/\b(fc|cf|afc|ec|sc|cd|ud|rcd|rc|club|clube|esporte|futebol|de|da|do|the)\b/g, " ").replace(/[^a-z0-9]+/g, "");

/** Nome sem acento nem sigla → chave. O oficial vale mais que o curto. */
const PELO_NOME = new Map<string, string>([
  ...Object.entries(TIMES).map(([chave, t]) => [simples(t.nome), chave] as const),
  ...Object.keys(TIMES).map((chave) => [simples(chave), chave] as const),
]);
export const chaveDoTime = (nome: string) => APELIDOS[nome] ?? (TIMES[nome] ? nome : undefined) ?? PELO_NOME.get(simples(nome)) ?? nome;

export type PartidaLida = {
  competicao: string;
  inicio: number;
  /** Falso quando a ESPN ainda não tem a hora. */
  horaCerta: boolean;
  casa: string;
  fora: string;
  estado: "antes" | "vivo" | "fim" | "outro";
  placar: number[];
  tempo: string;
  /** "Semifinal", "Final": só no mata-mata. */
  fase?: string;
  /** Só nas ligas extras, que não têm times cadastrados no site. */
  times?: { nome: string; cor?: string; escudo?: string }[];
  local?: string;
};

type Lado = { homeAway: string; score?: string; team: { displayName: string; shortDisplayName?: string; color?: string; logo?: string } };
type Evento = {
  date: string;
  season?: { slug?: string };
  status: { period?: number; displayClock?: string; type: { state: string; name: string; completed?: boolean } };
  competitions: { timeValid?: boolean; competitors: Lado[]; venue?: { fullName?: string } }[];
};

function tempoDe({ period = 0, displayClock = "", type }: Evento["status"], porPeriodos: boolean) {
  if (/HALFTIME/.test(type.name)) return "Intervalo";
  if (/SHOOTOUT/.test(type.name)) return "Pênaltis";
  if (!porPeriodos) return displayClock || "Ao vivo";
  if (/END_PERIOD/.test(type.name)) return `Fim do ${period}º`;
  return `${period > 4 ? "Prorr." : `${period}º`} ${displayClock}`.trim();
}

const FASES: [RegExp, string][] = [
  [/relegation/, "Rebaixamento"],
  [/play-in/, "Play-in"],
  [/post-season/, "Playoffs"],
  [/knockout-round-playoffs/, "Playoffs"],
  [/round-of-16/, "Oitavas"],
  [/quarterfinal/, "Quartas"],
  [/semifinal/, "Semifinal"],
  [/bronze|third/, "3º lugar"],
  [/finals?$/, "Final"],
];
const TACAS: [RegExp, string][] = [[/inconfidencia/, "Troféu Inconfidência"], [/farroupilha/, "Taça Farroupilha"], [/taca-rio/, "Taça Rio"]];
function faseDe(slug = ""): string | undefined {
  const fase = FASES.find(([r]) => r.test(slug))?.[1];
  const taca = TACAS.find(([r]) => r.test(slug))?.[1];
  return fase && taca ? `${taca}, ${fase.toLowerCase()}` : fase;
}

/** Vaga ainda sem dono: "TBD Home", "Winner Match 49". */
const semDono = (nome: string) => /\bTBD\b|\bWinner\b|\bLoser\b|\bSeed\b|\//i.test(nome) && !APELIDOS[nome];

/** Lê um dia (20261226) ou um mês (202612). */
export async function lerPlacares(competicao: string, datas: string): Promise<PartidaLida[]> {
  const liga = ligaDe(competicao);
  if (!liga) return [];
  const extra = !LIGAS[competicao];
  const { events = [] } = await pedir<{ events?: Evento[] }>(`site/v2/sports/${liga}/scoreboard?dates=${datas}&limit=400`);
  return events.flatMap((e) => {
    const lados = e.competitions[0]?.competitors ?? [];
    const casa = lados.find((l) => l.homeAway === "home");
    const fora = lados.find((l) => l.homeAway === "away");
    if (!casa || !fora || semDono(casa.team.displayName) || semDono(fora.team.displayName)) return [];
    const { state, completed, name } = e.status.type;
    const adiado = /POSTPONED|CANCEL|ABANDON|SUSPEND|FORFEIT/.test(name);
    return [{
      competicao,
      inicio: Date.parse(e.date),
      horaCerta: e.competitions[0].timeValid !== false && !/TBD/.test(name),
      // Nas ligas extras o nome fica como vem: há clubes homônimos aos do cadastro.
      casa: extra ? casa.team.displayName : chaveDoTime(casa.team.displayName),
      fora: extra ? fora.team.displayName : chaveDoTime(fora.team.displayName),
      times: extra
        ? [casa, fora].map(({ team }) => ({ nome: team.shortDisplayName ?? team.displayName, cor: team.color ? `#${team.color}` : undefined, escudo: team.logo }))
        : undefined,
      local: extra ? e.competitions[0].venue?.fullName : undefined,
      estado: adiado ? "outro" as const : state === "in" ? "vivo" as const : state === "post" && completed !== false ? "fim" as const : "antes" as const,
      placar: [Number(casa.score) || 0, Number(fora.score) || 0],
      tempo: tempoDe(e.status, !liga.startsWith("soccer")),
      fase: faseDe(e.season?.slug),
    }];
  });
}

export type LinhaLida = { time: string; numeros: Record<string, number> };
export type TabelaLida = { ano: number; grupos: { nome: string; linhas: LinhaLida[] }[] };
type Entrada = { team?: { displayName: string }; athlete?: { displayName: string }; stats: { name: string; value?: number }[] };
type Classificacao = { season?: { year: number }; children?: { name: string; standings?: { season?: number | string; entries: Entrada[] } }[] };

const POSICAO = ["playoffSeed", "rank"];

/** Classificação da temporada atual. `liga` é o código da ESPN. */
export async function lerTabela(liga: string): Promise<TabelaLida> {
  const d = await pedir<Classificacao>(`v2/sports/${liga}/standings`);
  const grupos = (d.children ?? []).map((g) => {
    const linhas = (g.standings?.entries ?? []).map((e) => ({
      time: e.team?.displayName ?? e.athlete?.displayName ?? "",
      numeros: Object.fromEntries(e.stats.map((n) => [n.name, n.value ?? 0])),
    }));
    const posicao = POSICAO.find((n) => linhas.every((l) => l.numeros[n] > 0));
    if (posicao) linhas.sort((a, b) => a.numeros[posicao] - b.numeros[posicao]);
    return { nome: g.name, linhas };
  });
  return { ano: Number(d.season?.year ?? d.children?.[0]?.standings?.season) || 0, grupos };
}

export type MarcadorLido = { nome: string; time: string; valor: number };
export type MarcadoresLidos = { ano: number; lista: MarcadorLido[] };
type Lider = { value: number; athlete: { displayName: string; team?: { displayName: string } }; team?: { displayName: string } };

/** Goleadores ou cestinhas, do primeiro ao décimo. */
export async function lerMarcadores(liga: string): Promise<MarcadoresLidos> {
  const basquete = liga.startsWith("basketball");
  let ano: number;
  let lideres: Lider[];
  if (basquete) {
    const d = await pedir<{ currentSeason: { year: number }; leaders?: { categories: { name: string; leaders: Lider[] }[] } }>(`site/v3/sports/${liga}/leaders`);
    ano = d.currentSeason.year;
    lideres = d.leaders?.categories.find((c) => c.name === "pointsPerGame")?.leaders ?? [];
  } else {
    const d = await pedir<{ season: { year: number }; stats?: { name: string; leaders: Lider[] }[] }>(`site/v2/sports/${liga}/statistics`);
    ano = d.season.year;
    lideres = d.stats?.find((c) => c.name === "goalsLeaders")?.leaders ?? [];
  }
  const lista = lideres
    .map((l) => ({ nome: l.athlete.displayName, time: l.team?.displayName ?? l.athlete.team?.displayName ?? "", valor: Math.round(l.value * 10) / 10 }))
    .filter((l) => l.valor > 0)
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 10);
  return { ano, lista };
}

/** Vitórias em corridas da Fórmula 1 no ano. A sprint não conta. */
export async function lerVitoriasDaF1(ano: number): Promise<MarcadorLido[]> {
  type Prova = { type?: { abbreviation?: string }; competitors?: { winner?: boolean; athlete?: { displayName: string } }[] };
  const { events = [] } = await pedir<{ events?: { competitions?: Prova[] }[] }>(`site/v2/sports/racing/f1/scoreboard?dates=${ano}&limit=100`);
  const vitorias = new Map<string, number>();
  for (const prova of events.flatMap((e) => e.competitions ?? [])) {
    const nome = prova.type?.abbreviation === "Race" ? prova.competitors?.find((c) => c.winner)?.athlete?.displayName : undefined;
    if (nome) vitorias.set(nome, (vitorias.get(nome) ?? 0) + 1);
  }
  return [...vitorias].map(([nome, valor]) => ({ nome, time: "", valor })).sort((a, b) => b.valor - a.valor);
}
