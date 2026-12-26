import "server-only";
import { unstable_cache } from "next/cache";
import type { Jogo, Time } from "./tipos";

/**
 * Futebol da agenda do ge (ge.globo.com/agenda): jogos de anteontem a depois de
 * amanhã, com canal de transmissão. Os dados vêm dentro da própria página, que o
 * robots.txt deles permite ler. Não é um serviço aberto nem licenciado: se o
 * formato mudar ou o acesso for bloqueado, o site segue só com as outras fontes.
 */
const AGENDA = "https://ge.globo.com/agenda/";

type Clube = { popularName: string; name: string; badgeSvg?: string; badgePng?: string };
type Evento = {
  match?: {
    id: number;
    firstContestant: Clube;
    secondContestant: Clube;
    startDate: string;
    startHour: string | null;
    scoreboard?: { home: number | null; away: number | null } | null;
    location?: { popularName?: string } | null;
    phase?: { name?: string } | null;
    liveWatchSources?: { name: string }[];
  };
};
type Dia = { championshipsAgenda: { championship: { name: string }; past?: Evento[]; now?: Evento[]; future?: Evento[] }[] | null };

/** O objeto JSON que começa em `inicio`, contando as chaves. */
function recortar(texto: string, inicio: number) {
  let fundo = 0;
  let emTexto = false;
  for (let i = inicio; i < texto.length; i++) {
    const c = texto[i];
    if (emTexto) {
      if (c === "\\") i++;
      else if (c === '"') emTexto = false;
    } else if (c === '"') emTexto = true;
    else if (c === "{") fundo++;
    else if (c === "}" && --fundo === 0) return texto.slice(inicio, i + 1);
  }
  throw new Error("Agenda do ge em formato inesperado");
}

const CANAIS: Record<string, string> = { sportv: "sportv", globoplay: "Globoplay", premiere: "Premiere", globo: "Globo", tvglobo: "Globo", getv: "ge tv", cazetv: "CazéTV" };

async function ler(): Promise<Jogo[]> {
  const resposta = await fetch(AGENDA, { cache: "no-store", signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "PulsoSports/1.0" } });
  if (!resposta.ok) throw new Error(`ge respondeu ${resposta.status}`);
  const pagina = await resposta.text();
  const variavel = pagina.indexOf("window.dataSportsSchedule");
  const futebol = pagina.indexOf("sport:", variavel);
  if (variavel < 0 || futebol < 0) throw new Error("Agenda do ge em formato inesperado");
  const dias = JSON.parse(recortar(pagina, pagina.indexOf("{", futebol))) as Record<string, Dia>;

  return Object.values(dias).flatMap((dia) =>
    (dia.championshipsAgenda ?? []).flatMap(({ championship, past = [], now = [], future = [] }) =>
      [...past, ...now, ...future].flatMap(({ match }, n): Jogo[] => {
        if (!match?.firstContestant || !match.secondContestant) return [];
        // Horário de Brasília.
        const inicio = Date.parse(`${match.startDate}T${match.startHour ?? "12:00:00"}-03:00`);
        if (Number.isNaN(inicio)) return [];
        const [casa, fora] = [match.firstContestant, match.secondContestant].map(
          (c): Time => ({ nome: c.popularName || c.name, oficial: c.name, cor: "#3a3a3a", escudo: c.badgeSvg || c.badgePng }),
        );
        const { home, away } = match.scoreboard ?? {};
        const placar = typeof home === "number" && typeof away === "number" ? [home, away] : undefined;
        const acontecendo = n >= past.length && n < past.length + now.length;
        const canais = [...new Set((match.liveWatchSources ?? []).map((s) => CANAIS[s.name.toLowerCase().replace(/\s/g, "")] ?? s.name))];
        return [{
          id: `ge|${match.id}`,
          competicao: championship.name,
          modalidade: "Futebol",
          inicio,
          aDefinir: !match.startHour || undefined,
          casa,
          fora,
          local: match.location?.popularName,
          selo: match.phase?.name,
          transmissao: canais.join(", ") || undefined,
          placar: n < past.length ? placar : undefined,
          vivo: acontecendo && placar ? { placar, tempo: "Ao vivo" } : undefined,
          extra: true,
        }];
      }),
    ),
  );
}

const guardado = unstable_cache(ler, ["agenda-ge"], { revalidate: 600 });
const previa = process.env.NEXT_PUBLIC_PREVIA === "1";

const diaDe = (instante: number) => Math.floor((instante - 3 * 3_600_000) / 86_400_000);

const palavras = (t: Time) =>
  new Set(
    `${t.nome} ${t.oficial ?? ""}`
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((p) => p.length > 3 && !["club", "clube", "futebol", "football", "esporte", "sport"].includes(p)),
  );
const parecidos = (a: Time, b: Time) => {
  const de = palavras(b);
  return a.nome.toLowerCase() === b.nome.toLowerCase() || [...palavras(a)].some((p) => de.has(p));
};

/** O ge dá o canal dos jogos que o site já tem e acrescenta os que faltam. */
export async function juntarComGe(jogos: Jogo[]): Promise<Jogo[]> {
  const doGe = await guardado().catch(() => []);
  const lista = [...jogos];
  for (const g of doGe) {
    // O mesmo jogo: os dois times no mesmo dia (os horários às vezes divergem) ou um deles no mesmo horário.
    const i = lista.findIndex((j) => {
      if (!j.modalidade.startsWith("Futebol")) return false;
      const [casa, fora] = [parecidos(j.casa, g.casa), parecidos(j.fora, g.fora)];
      return (casa && fora && diaDe(j.inicio) === diaDe(g.inicio)) || ((casa || fora) && Math.abs(j.inicio - g.inicio) <= 20 * 60_000);
    });
    if (i >= 0) {
      if (g.transmissao) lista[i] = { ...lista[i], transmissao: g.transmissao };
    } else {
      // A prévia não carrega imagens de fora: ali fica a inicial do time.
      lista.push(previa ? { ...g, casa: { ...g.casa, escudo: undefined }, fora: { ...g.fora, escudo: undefined } } : g);
    }
  }
  return lista.sort((a, b) => a.inicio - b.inicio);
}
