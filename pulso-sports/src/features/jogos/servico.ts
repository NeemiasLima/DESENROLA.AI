import "server-only";
import { competicoes } from "@/features/competicoes/dados";
import { sql } from "@/lib/banco";
import { DIREITOS } from "./cadastro";
import { FOTOS_DE_ESTADIO } from "./fotos";
import { chaveDoJogo, jogosDeLancamento } from "./lancamento";
import { TIMES } from "./times";
import type { Jogo, RegistroDeJogo, Time } from "./tipos";

const MODALIDADE: Record<string, string> = Object.fromEntries(competicoes.map((c) => [c.nome, c.modalidade]));

/** Time fora do cadastro ainda aparece, com a inicial no lugar do escudo. */
const timeDe = (nome: string): Time => TIMES[nome] ?? { nome, cor: "#3a3a3a" };

const COMPETICOES_NO_TRANSFERMARKT: Record<string, string> = {
  "Premier League": "https://www.transfermarkt.com.br/premier-league/startseite/wettbewerb/GB1",
  LaLiga: "https://www.transfermarkt.com.br/laliga/startseite/wettbewerb/ES1",
};

const noTransfermarkt = (nome: string) =>
  `https://www.transfermarkt.com.br/schnellsuche/ergebnis/schnellsuche?query=${encodeURIComponent(nome)}`;

function linksDe(registro: RegistroDeJogo) {
  if (registro.competicao === "NBA") return [{ nome: "Estatísticas em nba.com", url: "https://www.nba.com/stats" }];
  const liga = COMPETICOES_NO_TRANSFERMARKT[registro.competicao];
  if (!liga) return [];
  return [
    { nome: `${timeDe(registro.casa).nome} no Transfermarkt`, url: noTransfermarkt(registro.casa) },
    { nome: `${timeDe(registro.fora).nome} no Transfermarkt`, url: noTransfermarkt(registro.fora) },
    { nome: `${registro.competicao} no Transfermarkt`, url: liga },
  ];
}

const paraTela = (j: RegistroDeJogo, id: string, modalidade = MODALIDADE[j.competicao] ?? "Futebol"): Jogo => ({
  id,
  competicao: j.competicao,
  modalidade,
  rodada: j.rodada ?? undefined,
  inicio: Date.parse(j.inicio),
  casa: timeDe(j.casa),
  fora: timeDe(j.fora),
  local: j.local ?? TIMES[j.casa]?.estadio,
  transmissao: j.transmissao ?? DIREITOS[j.competicao],
  destaque: j.destaque ?? undefined,
  selo: j.selo ?? undefined,
  placar: j.placar,
  fotoCasa: FOTOS_DE_ESTADIO[j.casa],
  fotoFora: FOTOS_DE_ESTADIO[j.fora],
  links: linksDe(j),
});

type Registro = Omit<RegistroDeJogo, "inicio" | "placar"> & {
  id: number; inicio: Date; modalidade: string | null; placar_casa: number | null; placar_fora: number | null;
};

/** Do mais antigo ao mais distante: últimos 30 dias e os próximos 60. */
export async function listarJogos(): Promise<Jogo[]> {
  if (!sql) return jogosDeLancamento().map((j) => paraTela(j, chaveDoJogo(j)));
  const registros = await sql<Registro[]>`
    select j.id, j.competicao, c.modalidade, j.rodada, j.inicio, j.casa, j.fora, j.local, j.transmissao, j.destaque, j.selo,
           j.placar_casa, j.placar_fora
    from jogos j left join competicoes c on c.nome = j.competicao
    where j.inicio between now() - interval '30 days' and now() + interval '60 days' order by j.inicio, j.id`;
  return registros.map(({ id, inicio, modalidade, placar_casa, placar_fora, ...j }) =>
    paraTela(
      {
        ...j,
        inicio: inicio.toISOString(),
        placar: placar_casa !== null && placar_fora !== null ? [placar_casa, placar_fora] : undefined,
      },
      String(id),
      modalidade ?? undefined,
    ),
  );
}
