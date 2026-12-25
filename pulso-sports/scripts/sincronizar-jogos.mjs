/**
 * Atualiza a tabela real de jogos.
 *
 *   npm run jogos
 *
 * Fonte: openfootball/football.json, base aberta em domínio público (CC0).
 * Só entram partidas com horário confirmado; os horários locais viram UTC.
 */
import { writeFile } from "node:fs/promises";

const TEMPORADA = "2026-27";
const LIGAS = [
  { arquivo: "en.1", competicao: "Premier League", fuso: "Europe/London" },
  { arquivo: "es.1", competicao: "LaLiga", fuso: "Europe/Madrid" },
];
const BASE = "https://raw.githubusercontent.com/openfootball/football.json/master";
const SAIDA = new URL("../src/features/jogos/calendario.json", import.meta.url);

/** Converte data e hora locais de um fuso para ISO em UTC. */
function paraUTC(data, hora, fuso) {
  const palpite = Date.parse(`${data}T${hora}:00Z`);
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(palpite).map((p) => [p.type, p.value]),
  );
  const local = Date.parse(`${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}:00Z`);
  return new Date(palpite - (local - palpite)).toISOString();
}

const jogos = [];
for (const liga of LIGAS) {
  const resposta = await fetch(`${BASE}/${TEMPORADA}/${liga.arquivo}.json`);
  if (!resposta.ok) throw new Error(`${liga.arquivo}: HTTP ${resposta.status}`);
  const { matches } = await resposta.json();
  for (const m of matches) {
    if (!m.time) continue;
    const placar = m.score?.ft;
    jogos.push({
      competicao: liga.competicao,
      rodada: Number(m.round.replace(/\D/g, "")),
      inicio: paraUTC(m.date, m.time, liga.fuso),
      casa: m.team1,
      fora: m.team2,
      ...(placar && { placar }),
    });
  }
}

// O site mostra a semana corrente; guardar a temporada passada só pesaria.
const corte = Date.now() - 3 * 86_400_000;
const proximos = jogos
  .filter((j) => Date.parse(j.inicio) > corte)
  .sort((a, b) => a.inicio.localeCompare(b.inicio));

await writeFile(SAIDA, `${JSON.stringify({ atualizadoEm: new Date().toISOString(), jogos: proximos }, null, 1)}\n`);
console.log(`${proximos.length} jogos gravados, de ${proximos[0]?.inicio} a ${proximos.at(-1)?.inicio}`);
