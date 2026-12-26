import "server-only";
import { cache } from "react";
import { competicoes } from "@/features/competicoes/dados";
import { SELECOES } from "@/features/copa/dados";
import { sql } from "@/lib/banco";
import { completarComResultados } from "./automatico";
import { jogosDasOutrasLigas } from "./extras";
import { juntarComGe } from "./ge";
import { DIREITOS } from "./cadastro";
import { FOTOS_DE_ESTADIO } from "./fotos";
import { COR_DA_SELECAO, SELECOES_DE_2026 } from "./selecoes";
import { chaveDoJogo, jogosDeLancamento } from "./lancamento";
import { TIMES } from "./times";
import type { Jogo, RegistroDeJogo, Time } from "./tipos";

const MODALIDADE: Record<string, string> = Object.fromEntries(competicoes.map((c) => [c.nome, c.modalidade]));

/** Seleção aparece com a bandeira; vaga em disputa, só com a inicial. */
const SELECOES_POR_NOME: Record<string, Time> = Object.fromEntries(
  Object.values(SELECOES).map((s) => [
    s.nome,
    {
      nome: s.nome,
      cor: COR_DA_SELECAO[s.bandeiras[0]] ?? "#1f3a5f",
      escudo: s.bandeiras.length === 1 ? `/imagens/bandeiras/${s.bandeiras[0]}.webp` : undefined,
      jogador: s.bandeiras.join() === "br" ? { nome: "Geyse", foto: "geyse.webp" } : undefined,
    },
  ]),
);

/** Time fora do cadastro ainda aparece, com a inicial no lugar do escudo. */
const timeDe = (nome: string): Time => ({
  ...(TIMES[nome] ?? SELECOES_POR_NOME[nome] ?? SELECOES_DE_2026[nome] ?? { nome, cor: "#3a3a3a" }),
  oficial: nome,
  foto: FOTOS_DE_ESTADIO[nome],
});

const paraTela = (j: RegistroDeJogo, id: string, modalidade = MODALIDADE[j.competicao] ?? "Futebol"): Jogo => ({
  id,
  competicao: j.competicao,
  modalidade,
  rodada: j.rodada ?? undefined,
  inicio: Date.parse(j.inicio),
  aDefinir: j.a_definir || undefined,
  ate: j.ate ?? undefined,
  casa: timeDe(j.casa),
  fora: timeDe(j.fora),
  local: j.local ?? undefined,
  transmissao: j.transmissao ?? DIREITOS[j.competicao],
  destaque: j.destaque ?? undefined,
  selo: j.selo ?? undefined,
  placar: j.placar,
});

/** Jogo que veio da ESPN e não estava na tabela gravada. */
const criarJogo = (j: RegistroDeJogo) => paraTela(j, `${chaveDoJogo(j)}|${j.fora}`);

type Registro = Omit<RegistroDeJogo, "inicio" | "placar"> & {
  id: number; inicio: Date; modalidade: string | null; placar_casa: number | null; placar_fora: number | null;
};

/** Do mais antigo ao mais distante: a temporada que está em jogo e o ano seguinte. */
export const listarJogos = cache(async (): Promise<Jogo[]> => {
  const [principais, outros] = await Promise.all([listarDoSite(), jogosDasOutrasLigas()]);
  return revezar(await juntarComGe([...principais, ...outros]));
});

/** Cada partida do time mostra o próximo jogador do elenco. A lista já vem em ordem de data. */
function revezar(jogos: Jogo[]): Jogo[] {
  const vez = new Map<string, number>();
  const escalar = ({ elenco, naCopinha, ...t }: Time, copinha: boolean): Time => {
    // A Copinha é de base: o elenco profissional não entra, só quem é da base.
    if (copinha) return { ...t, jogador: naCopinha };
    if (!elenco?.length) return t;
    const n = vez.get(t.nome) ?? 0;
    vez.set(t.nome, n + 1);
    return { ...t, jogador: elenco[n % elenco.length] };
  };
  return jogos.map((j) => ({ ...j, casa: escalar(j.casa, j.competicao === "Copinha"), fora: escalar(j.fora, j.competicao === "Copinha") }));
}

async function listarDoSite(): Promise<Jogo[]> {
  if (!sql) return completarComResultados(jogosDeLancamento().map((j) => paraTela(j, chaveDoJogo(j))), criarJogo);
  const registros = await sql<Registro[]>`
    select j.id, j.competicao, c.modalidade, j.rodada, j.inicio, j.casa, j.fora, j.local, j.transmissao, j.destaque, j.selo,
           j.placar_casa, j.placar_fora, j.a_definir, j.ate::text as ate
    from jogos j left join competicoes c on c.nome = j.competicao
    where j.inicio between now() - interval '400 days' and now() + interval '400 days' order by j.inicio, j.id`;
  return completarComResultados(registros.map(({ id, inicio, modalidade, placar_casa, placar_fora, ...j }) =>
    paraTela(
      {
        ...j,
        inicio: inicio.toISOString(),
        placar: placar_casa !== null && placar_fora !== null ? [placar_casa, placar_fora] : undefined,
      },
      String(id),
      modalidade ?? undefined,
    ),
  ), criarJogo);
}

/** Recorte em dias em volta de agora, para páginas que não mostram a temporada toda. */
export function janela(jogos: Jogo[], antes: number, depois: number): Jogo[] {
  const agora = Date.now();
  return jogos.filter((j) => j.inicio > agora - antes * 86_400_000 && j.inicio < agora + depois * 86_400_000);
}
