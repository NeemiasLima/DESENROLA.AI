/**
 * Atualiza o calendário da temporada, com jogos e placares.
 *
 *   npm run jogos
 *
 * Fonte: fixturedownload.com, que publica as tabelas das ligas em JSON e em UTC.
 * O Brasileirão vem da tabela da CBF e fica em brasileirao-2027.json.
 */
import { readFile, writeFile } from "node:fs/promises";

const LIGAS = [
  { feed: "epl-2026", competicao: "Premier League" },
  { feed: "la-liga-2026", competicao: "LaLiga" },
  { feed: "champions-league-2026", competicao: "Champions League" },
  { feed: "nba-2026", competicao: "NBA", semRodada: true },
];
const SAIDA = new URL("../src/features/jogos/calendario.json", import.meta.url);

/** Nome no feed → chave do cadastro em src/features/jogos/times.ts. */
const NOMES = JSON.parse(await readFile(new URL("./nomes-dos-times.json", import.meta.url), "utf8"));

const jogos = [];
for (const liga of LIGAS) {
  const resposta = await fetch(`https://fixturedownload.com/feed/json/${liga.feed}`);
  if (!resposta.ok) throw new Error(`${liga.feed}: HTTP ${resposta.status}`);
  const partidas = await resposta.json();

  // Rodada inteira no mesmo horário, meses antes, é data provisória da tabela:
  // as emissoras ainda vão espalhar os jogos. A última rodada é simultânea mesmo.
  const horarios = new Map();
  for (const p of partidas) {
    const daRodada = horarios.get(p.RoundNumber) ?? new Set();
    horarios.set(p.RoundNumber, daRodada.add(p.DateUtc));
  }
  const ultima = Math.max(...horarios.keys());
  const provisoria = (p) =>
    p.DateUtc.includes(" 00:00") && !liga.semRodada
      ? true
      : liga.feed.startsWith("epl") && p.HomeTeamScore === null && p.RoundNumber !== ultima && horarios.get(p.RoundNumber).size === 1;

  for (const p of partidas) {
    const aDefinir = provisoria(p);
    const placar = p.HomeTeamScore === null || p.AwayTeamScore === null ? null : [p.HomeTeamScore, p.AwayTeamScore];
    jogos.push({
      competicao: liga.competicao,
      ...(liga.semRodada ? { numero: p.MatchNumber } : { rodada: p.RoundNumber }),
      // Sem hora marcada, meio-dia em UTC mantém o dia certo em Brasília.
      inicio: aDefinir ? `${p.DateUtc.slice(0, 10)}T12:00:00Z` : p.DateUtc.replace(" ", "T"),
      casa: NOMES[p.HomeTeam] ?? p.HomeTeam,
      fora: NOMES[p.AwayTeam] ?? p.AwayTeam,
      ...(liga.competicao === "Champions League" && { local: p.Location }),
      ...(aDefinir && { a_definir: true }),
      ...(placar && { placar }),
    });
  }
}

jogos.sort((a, b) => a.inicio.localeCompare(b.inicio));
const linhas = jogos.map((j) => ` ${JSON.stringify(j)}`).join(",\n");
await writeFile(SAIDA, `{"atualizadoEm":"${new Date().toISOString()}","jogos":[\n${linhas}\n]}\n`);
console.log(`${jogos.length} jogos gravados, de ${jogos[0].inicio} a ${jogos.at(-1).inicio}. ${jogos.filter((j) => j.placar).length} com placar.`);
