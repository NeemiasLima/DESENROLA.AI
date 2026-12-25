import "server-only";
import { unstable_cache } from "next/cache";
import { chaveDoTime, LIGAS, lerMarcadores, lerTabela, lerVitoriasDaF1, simples, type LinhaLida, type TabelaLida } from "@/features/jogos/espn";
import { timePorNome } from "@/features/jogos/escudos";
import { listarJogos } from "@/features/jogos/servico";
import { TIMES } from "@/features/jogos/times";
import type { Jogo } from "@/features/jogos/tipos";
import { emBrasilia } from "@/lib/tempo";
import { linhas } from "@/lib/listas";
import { competicoes as GRAVADAS } from "./dados";
import { lerClassificacao } from "./regras";
import { OUTRAS_FOTOS } from "./tabelas";
import type { Artilheiro, Competicao } from "./tipos";

/** Ano das listas gravadas em `tabelas.ts`. */
const GRAVADO_EM = 2026;
const F1 = "racing/f1";
const DIA = 86_400_000;

/** Ligas de agosto a maio, em que a temporada gravada ainda estava no meio. */
const EM_CURSO = new Set(["Premier League", "LaLiga", "Champions League", "NBA"]);

/** Até quando vale o resumo escrito à mão; depois ele é montado com os dados do dia. */
const RESUMO_VALE_ATE: Record<string, string> = {
  brasileirao: "2027-01-27", "superliga-masculina": "2027-01-11", copinha: "2027-01-02", "copa-feminina-2027": "2027-06-24",
  paulista: "2027-01-09", carioca: "2027-01-13", mineiro: "2027-01-03", gaucho: "2027-01-09",
  paranaense: "2027-01-03", baiano: "2027-01-09", cearense: "2027-01-03", goiano: "2027-01-03",
};

const tabelaGuardada = unstable_cache(lerTabela, ["espn-tabela"], { revalidate: 600 });
const marcadoresGuardados = unstable_cache(lerMarcadores, ["espn-marcadores"], { revalidate: 1_800 });
const vitoriasGuardadas = unstable_cache(lerVitoriasDaF1, ["espn-f1"], { revalidate: 3_600 });
const tentar = <T>(p: Promise<T>): Promise<T | undefined> => p.catch(() => undefined);

/** Quem a ESPN chama por outro nome. */
const NOMES: Record<string, string> = {
  "José Manuel López": "Flaco López", "Rômulo Simão": "Rômulo", "Tasos Douvikas": "Anastasios Douvikas", Fabinho: "Fabinho Polhão",
  "Alejandro Grimaldo": "Álex Grimaldo", "Oliver McBurnie": "Oli McBurnie", "Gabriel Moyses": "Gabriel Moysés",
};
/** Grafia e fotos de quem já está em alguma lista do site: uma por time, porque a camisa muda. */
type Conhecido = { nome: string; foto?: string; porTime: Map<unknown, string | undefined> };
const CONHECIDOS = new Map<string, Conhecido>();
for (const [nome, time = "", , foto] of linhas([...GRAVADAS.map((c) => c.artilharia ?? ""), OUTRAS_FOTOS].join("\n"))) {
  const c: Conhecido = CONHECIDOS.get(simples(nome)) ?? { nome, porTime: new Map() };
  c.foto ??= foto;
  c.porTime.set(timePorNome(time), foto);
  CONHECIDOS.set(simples(nome), c);
}
/** Nome de uma palavra só, como Renê, se repete: aí o time também precisa ser o mesmo. */
function pessoa(nome: string, time?: unknown) {
  const achado = CONHECIDOS.get(simples(NOMES[nome] ?? nome));
  if (!achado || !(nome.includes(" ") || achado.porTime.has(time))) return { nome, foto: undefined };
  return { nome: achado.nome, foto: achado.porTime.get(time) ?? achado.foto };
}

type Escritos = Map<unknown, string>;
const anotar = (nomes: string[]): Escritos => new Map(nomes.filter((n) => n && !n.startsWith("#")).map((n) => [timePorNome(n), n] as const));
/** Em último caso, o nome usado em qualquer tabela do site. */
const EM_TODO_O_SITE = anotar(GRAVADAS.flatMap((c) => linhas(c.linhas ?? "").map(([n]) => n)));

/** Escreve o time como a lista gravada já escreve: "Manchester City", "Boston Celtics" ou só "Celtics". */
const nomeadorDe = (escritos: Escritos) => (daEspn: string) => {
  const chave = chaveDoTime(daEspn);
  const time = TIMES[chave];
  return time ? (escritos.get(time) ?? EM_TODO_O_SITE.get(time) ?? time.nome) : chave;
};

const soma = (t: TabelaLida, campo: (l: LinhaLida) => number) => t.grupos.reduce((s, g) => s + g.linhas.reduce((x, l) => x + campo(l), 0), 0);
const jogosDe = ({ numeros: n }: LinhaLida) => n.gamesPlayed ?? (n.wins ?? 0) + (n.losses ?? 0);
const emCurso = (nome: string) => EM_CURSO.has(nome);
/** A NBA leva o ano em que termina; as outras, o ano em que começam. */
const anoDeInicio = (nome: string, ano: number) => (nome === "NBA" ? ano - 1 : ano);
const temporada = (nome: string, ano: number) => {
  const de = anoDeInicio(nome, ano);
  return emCurso(nome) ? `${de}-${String(de + 1).slice(-2)}` : String(de);
};

/**
 * Na virada do ano a ESPN mostra a tabela antiga com o rótulo da edição nova.
 * Tabela com mais jogos do que os já encerrados na temporada é a antiga.
 */
function ehDaTemporada(nome: string, t: TabelaLida, jogos: Jogo[]) {
  const de = anoDeInicio(nome, t.ano);
  const comeco = Date.UTC(de, emCurso(nome) ? 6 : 0, 1);
  const encerrados = jogos.filter((j) => j.placar && j.inicio >= comeco).length;
  return soma(t, jogosDe) / 2 <= encerrados + 3;
}

const GRUPOS: Record<string, string> = { "Eastern Conference": "Conferência Leste", "Western Conference": "Conferência Oeste" };
const decimal = (n: number) => n.toFixed(1).replace(".", ",");

function tabelaEmTexto(nome: string, t: TabelaLida, nomear: (n: string) => string) {
  const nba = nome === "NBA";
  return t.grupos
    .filter((g) => g.linhas.length)
    .flatMap((g) => [
      ...(t.grupos.length > 1 ? [`## ${GRUPOS[g.nome] ?? g.nome.replace(/^Group\b/, "Grupo")}`] : []),
      nba ? "# Time | V | D | Aprov. | Atrás" : "# Time | Pts | J | V | E | D | GP | GC | SG",
      ...g.linhas.map(({ time, numeros: n }) =>
        (nba
          ? [nomear(time), n.wins, n.losses, `${Math.round((100 * n.wins) / Math.max(1, n.wins + n.losses))}%`, decimal(n.gamesBehind ?? 0)]
          : [nomear(time), n.points, n.gamesPlayed, n.wins, n.ties, n.losses, n.pointsFor, n.pointsAgainst, n.pointDifferential]
        ).join(" | "),
      ),
    ])
    .join("\n");
}

const hoje = () => new Date(emBrasilia(Date.now()).dia * DIA).toISOString().slice(0, 10);
const FONTE = { nome: "ESPN", url: "https://www.espn.com.br/" };

function lideranca(nome: string, tabela: NonNullable<Competicao["tabela"]>, acabou: boolean) {
  const lideres = tabela.grupos.map((g) => g.linhas[0].nome);
  if (nome === "NBA") return acabou ? "Temporada encerrada." : `${lideres.join(" e ")} lideram as conferências.`;
  if (lideres.length > 1) return undefined;
  const [pontos] = tabela.grupos[0].linhas[0].valores;
  if (acabou) return `${lideres[0]} terminou na frente, com ${pontos} pontos.`;
  return Number(pontos) > 0 ? `${lideres[0]} lidera com ${pontos} pontos.` : undefined;
}

async function atualizarLiga(c: Competicao, jogos: Jogo[]): Promise<Competicao> {
  const gravada = GRAVADAS.find((g) => g.nome === c.nome);
  const liga = LIGAS[c.nome];
  const [tabela, marcadores] = await Promise.all([tentar(tabelaGuardada(liga)), tentar(marcadoresGuardados(liga))]);
  const nova = { ...c };

  const comecou = tabela && soma(tabela, jogosDe) > 0;
  if (tabela && tabela.grupos.some((g) => g.linhas.length) && ehDaTemporada(c.nome, tabela, jogos)) {
    const ano = anoDeInicio(c.nome, tabela.ano);
    // Antes da primeira rodada, a edição anterior diz mais do que uma tabela zerada.
    if (comecou || (emCurso(c.nome) ? ano > GRAVADO_EM : ano > GRAVADO_EM + 1)) {
      const doisTurnos = emCurso(c.nome) || c.nome === "Brasileirão";
      const mesmaEdicao = emCurso(c.nome) ? ano === GRAVADO_EM : c.nome !== "Brasileirão";
      nova.tabela = lerClassificacao(
        `${doisTurnos ? "Classificação de" : "Primeira fase de"} ${temporada(c.nome, tabela.ano)}`,
        tabelaEmTexto(c.nome, tabela, nomeadorDe(anotar(linhas(gravada?.linhas ?? "").map(([n]) => n)))),
        // As vagas de copa mudam a cada ano; o rebaixamento, não.
        mesmaEdicao || c.nome === "Champions League" || c.nome === "NBA" ? gravada?.zonas : (gravada?.zonas ?? "").split("\n").filter((z) => /rebaix/i.test(z)).join("\n"),
      );
      nova.atualizada = hoje();
      nova.fonte = FONTE;
    }
  }

  if (marcadores) {
    const ano = anoDeInicio(c.nome, marcadores.ano);
    const nomear = nomeadorDe(anotar(linhas(gravada?.artilharia ?? "").map(([, time = ""]) => time)));
    if (marcadores.lista.length && (emCurso(c.nome) || ano > GRAVADO_EM)) {
      nova.artilharia = marcadores.lista.map((m): Artilheiro => ({ ...pessoa(m.nome, TIMES[chaveDoTime(m.time)]), time: nomear(m.time), gols: m.valor }));
      if (!emCurso(c.nome)) nova.artilhariaTitulo = `Artilharia de ${ano}`;
    } else if (!marcadores.lista.length && ano > (emCurso(c.nome) ? GRAVADO_EM : GRAVADO_EM + 1)) nova.artilharia = [];
  }
  return nova;
}

async function atualizarF1(c: Competicao): Promise<Competicao> {
  const tabela = await tentar(tabelaGuardada(F1));
  // O ano gravado já terminou e tem as equipes; a ESPN só entra na temporada seguinte.
  if (!tabela || tabela.ano <= GRAVADO_EM) return c;
  const pontos = ({ numeros: n }: LinhaLida) => n.championshipPts ?? n.points ?? 0;
  if (soma(tabela, pontos) === 0) return c;
  const vitorias = await tentar(vitoriasGuardadas(tabela.ano));
  const [pilotos, equipes] = tabela.grupos;
  const bloco = (titulo: string, coluna: string, g?: TabelaLida["grupos"][number]) =>
    g ? [`## ${titulo}`, `# ${coluna} | Pts`, ...g.linhas.map((l) => `${l.time} | ${pontos(l)}`)] : [];
  return {
    ...c,
    resumo: `${pilotos.linhas[0].time} lidera com ${pontos(pilotos.linhas[0])} pontos.`,
    tabela: lerClassificacao(`Classificação de ${tabela.ano}`, [...bloco("Pilotos", "Piloto", pilotos), ...bloco("Equipes", "Equipe", equipes)].join("\n")),
    artilharia: vitorias?.map((v) => ({ ...pessoa(v.nome), time: "", gols: v.valor })) ?? [],
    artilhariaTitulo: `Vitórias em ${tabela.ano}`,
    atualizada: hoje(),
    fonte: FONTE,
  };
}

/** Troca o resumo que venceu por um que continua verdadeiro. Texto mudado no painel fica como está. */
function resumoDoDia(c: Competicao, jogos: Jogo[]): Competicao {
  const original = GRAVADAS.find((g) => g.id === c.id);
  if (!original || c.resumo !== original.resumo) return c;
  const vale = RESUMO_VALE_ATE[c.id];
  if (vale ? hoje() < vale : !LIGAS[c.nome]) return c;
  const agora = Date.now();
  const inicioDaEdicao = vale ? Date.parse(vale) - 200 * DIA : 0;
  const daEdicao = jogos.filter((j) => j.inicio > inicioDaEdicao);
  const acabou = daEdicao.length > 0 && daEdicao.every((j) => j.inicio < agora - 14 * DIA);
  const tabelaNova = c.fonte === FONTE ? c.tabela : undefined;
  const lider = tabelaNova && lideranca(c.nome, tabelaNova, acabou);
  if (lider) return { ...c, resumo: lider };
  return vale ? { ...c, resumo: "Veja os jogos desta temporada." } : c;
}

/** Classificação, artilharia e resumo do dia, sem ninguém precisar editar. Sem resposta da ESPN, fica o que está gravado. */
export async function colocarEmDia(competicoes: Competicao[]): Promise<Competicao[]> {
  const jogos = await listarJogos();
  return Promise.all(
    competicoes.map(async (c) => {
      const seus = jogos.filter((j) => j.competicao === c.nome);
      const nova = LIGAS[c.nome] ? await atualizarLiga(c, seus) : c.id === "formula-1" ? await atualizarF1(c) : c;
      return resumoDoDia(nova, seus);
    }),
  );
}
