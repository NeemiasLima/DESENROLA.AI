import { TIMES } from "./times";

/**
 * Placares da ESPN: serviço aberto, mas não oficial, que pode mudar sem aviso.
 * Se ele sair do ar, o site segue com as tabelas gravadas. Para trocar de
 * fornecedor, basta este arquivo devolver a mesma lista de PartidaLida.
 */
const ENDERECO = "https://site.api.espn.com/apis/site/v2/sports";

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

/** Nome na ESPN → chave do time no site, quando não são parecidos. */
const APELIDOS: Record<string, string> = {
  "Racing Santander": "Real Racing Club de Santander", Deportivo: "RC Deportivo La Coruña", "Real Betis": "Real Betis Balompié",
  "VfB Stuttgart": "Stuttgart", "Shakhtar Donetsk": "Shakhtar", "Bayern Munich": "Bayern München", "Bodo/Glimt": "Bodø/Glimt",
  "Feyenoord Rotterdam": "Feyenoord", Internazionale: "Inter", "LASK Linz": "LASK", "AS Roma": "Roma", "Paris Saint-Germain": "Paris",
  "Borussia Dortmund": "B. Dortmund", "PSV Eindhoven": "PSV", "Slavia Prague": "Slavia Praha", "Viking FK": "Viking", "Sabah FK": "Sabah",
  "LA Clippers": "Los Angeles Clippers", "Red Bull Bragantino": "Bragantino", "Vasco da Gama": "Vasco",
  "Primavera SP": "Primavera", "AE Velo Clube": "Velo Clube", "CA Juventus": "Juventus", Boavista: "Boavista-RJ", "Americano Campos": "Americano",
  Itabirito: "Minas do Sul", "América Mineiro": "América-MG", Athletic: "Athletic-MG", Ypiranga: "Ypiranga-RS", "Caxias do Sul": "Caxias",
  Brazil: "Brasil", "New Zealand": "Nova Zelândia", Denmark: "Dinamarca", England: "Inglaterra", Morocco: "Marrocos", "North Korea": "Coreia do Norte",
  Italy: "Itália", Spain: "Espanha", Malawi: "Malaui", Germany: "Alemanha", France: "França", Iceland: "Islândia", Cameroon: "Camarões",
  "South Korea": "Coreia do Sul", Norway: "Noruega", Netherlands: "Países Baixos", Algeria: "Argélia", Japan: "Japão", "United States": "Estados Unidos",
  Philippines: "Filipinas", "Republic of Ireland": "Irlanda", Sweden: "Suécia",
};

const simples = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ")
    .replace(/\b(fc|cf|afc|ec|sc|cd|ud|rcd|rc|club|clube|esporte|futebol|de|da|do|the)\b/g, " ").replace(/[^a-z0-9]+/g, "");

/** Nome sem acento nem sigla → chave. O oficial vale mais que o curto. */
const PELO_NOME = new Map<string, string>([
  ...Object.entries(TIMES).map(([chave, t]) => [simples(t.nome), chave] as const),
  ...Object.keys(TIMES).map((chave) => [simples(chave), chave] as const),
]);
export const chaveDoTime = (nome: string) => APELIDOS[nome] ?? PELO_NOME.get(simples(nome)) ?? nome;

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
};

type Lado = { homeAway: string; score?: string; team: { displayName: string } };
type Evento = {
  date: string;
  status: { period?: number; displayClock?: string; type: { state: string; name: string; completed?: boolean } };
  competitions: { timeValid?: boolean; competitors: Lado[] }[];
};

function tempoDe({ period = 0, displayClock = "", type }: Evento["status"], basquete: boolean) {
  if (/HALFTIME/.test(type.name)) return "Intervalo";
  if (/SHOOTOUT/.test(type.name)) return "Pênaltis";
  if (!basquete) return displayClock || "Ao vivo";
  if (/END_PERIOD/.test(type.name)) return `Fim do ${period}º`;
  return `${period > 4 ? "Prorr." : `${period}º`} ${displayClock}`.trim();
}

/** Lê um dia (20261226) ou um mês (202612). Falha vira lista vazia. */
export async function lerPlacares(competicao: string, datas: string): Promise<PartidaLida[]> {
  const liga = LIGAS[competicao];
  if (!liga) return [];
  try {
    const resposta = await fetch(`${ENDERECO}/${liga}/scoreboard?dates=${datas}&limit=400`, { cache: "no-store", signal: AbortSignal.timeout(9_000) });
    if (!resposta.ok) return [];
    const { events = [] } = (await resposta.json()) as { events?: Evento[] };
    return events.flatMap((e) => {
      const lados = e.competitions[0]?.competitors ?? [];
      const casa = lados.find((l) => l.homeAway === "home");
      const fora = lados.find((l) => l.homeAway === "away");
      if (!casa || !fora) return [];
      const { state, completed, name } = e.status.type;
      const adiado = /POSTPONED|CANCEL|ABANDON|SUSPEND|FORFEIT/.test(name);
      return [{
        competicao,
        inicio: Date.parse(e.date),
        horaCerta: e.competitions[0].timeValid !== false && !/TBD/.test(name),
        casa: chaveDoTime(casa.team.displayName),
        fora: chaveDoTime(fora.team.displayName),
        estado: adiado ? "outro" as const : state === "in" ? "vivo" as const : state === "post" && completed !== false ? "fim" as const : "antes" as const,
        placar: [Number(casa.score) || 0, Number(fora.score) || 0],
        tempo: tempoDe(e.status, liga.startsWith("basketball")),
      }];
    });
  } catch {
    return [];
  }
}
