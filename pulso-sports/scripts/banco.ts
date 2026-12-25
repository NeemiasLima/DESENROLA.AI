/**
 * Cria as tabelas e carrega o conteúdo de lançamento.
 * Pode rodar de novo: só entra o que ainda não existe, nada é sobrescrito.
 * Uso: npm run banco
 */
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { competicoes } from "../src/features/competicoes/dados";
import { equipe } from "../src/features/equipe/dados";
import { chaveDoJogo, jogosDeLancamento } from "../src/features/jogos/lancamento";
import { categorias, noticias } from "../src/features/noticias/dados";
import { grade } from "../src/features/programacao/dados";
import { videos } from "../src/features/videos/dados";
import { emLinhas } from "../src/lib/listas";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Defina DATABASE_URL no arquivo .env.local.");
  process.exit(1);
}
const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

async function principal() {
  await sql.unsafe(readFileSync(new URL("../banco/esquema.sql", import.meta.url), "utf8"));

  await sql.begin(async (tx) => {
    const vazia = async (tabela: string) => (await tx`select 1 from ${tx(tabela)} limit 1`).length === 0;

    // Tabela vazia recebe o conteúdo; tabela em uso não é tocada, para que
    // itens excluídos no painel não voltem.
    if (await vazia("categorias")) await tx`insert into categorias ${tx(categorias.map((nome, ordem) => ({ nome, ordem })))}`;
    if (await vazia("profissionais")) await tx`insert into profissionais ${tx(equipe.map((p, ordem) => ({ ...p, ordem })))}`;
    if (await vazia("competicoes")) {
      await tx`insert into competicoes ${tx(
        competicoes.map((c, ordem) => ({
          id: c.id, nome: c.nome, modalidade: c.modalidade, abrangencia: c.abrangencia, resumo: c.resumo, sobre: c.sobre,
          imagem: c.imagem, alt: c.alt, tabela_titulo: c.tabela?.titulo ?? null, unidade: c.tabela?.unidade ?? null,
          linhas: emLinhas((c.tabela?.linhas ?? []).map((l) => [l.nome, l.valor])),
          artilharia: emLinhas(c.artilharia.map((a) => [a.nome, a.time, String(a.gols), a.foto])),
          atualizada: c.atualizada ?? null, fonte_nome: c.fonte?.nome ?? null, fonte_url: c.fonte?.url ?? null, ordem,
        })),
      )}`;
    }
    if (await vazia("noticias")) {
      await tx`insert into noticias ${tx(
        [...noticias].reverse().map((n) => ({
          slug: n.slug, titulo: n.titulo, linha_fina: n.linhaFina, categoria: n.categoria, competicao: n.competicao ?? null,
          data: n.data, imagem: n.imagem, alt: n.alt, credito_texto: n.credito.texto, credito_url: n.credito.url,
          corpo: n.corpo.join("\n\n"), fontes: emLinhas(n.fontes.map((f) => [f.nome, f.url])), destaque: n.destaque ?? null, publicado: true,
        })),
      )}`;
    }
    if (await vazia("programas")) {
      const linhas = (dias: string, lista: typeof grade.semana) =>
        lista.map((p) => ({ nome: p.nome, descricao: p.descricao, dias, inicio: p.inicio, fim: p.fim, apresentador: p.apresentador ?? null, tipo: p.tipo }));
      await tx`insert into programas ${tx([...linhas("semana", grade.semana), ...linhas("fim de semana", grade.fimDeSemana)])}`;
    }
    if (await vazia("videos")) {
      await tx`insert into videos ${tx(videos.map((v) => ({ titulo: v.titulo, tipo: v.tipo, sinopse: v.sinopse, imagem: v.imagem, alt: v.alt, url: v.url, data: v.data, publicado: true })))}`;
    }

    // Jogos novos entram. Nos que já existem, só o placar que falta é preenchido.
    const jogos = jogosDeLancamento().map((j) => ({
      chave: chaveDoJogo(j), competicao: j.competicao, rodada: j.rodada ?? null, inicio: j.inicio, casa: j.casa, fora: j.fora,
      local: j.local ?? null, transmissao: j.transmissao ?? null, destaque: j.destaque ?? null, selo: j.selo ?? null,
      placar_casa: j.placar?.[0] ?? null, placar_fora: j.placar?.[1] ?? null,
    }));
    const lidos = await tx<{ novo: boolean }[]>`
      insert into jogos ${tx(jogos)} on conflict (chave) do update
      set placar_casa = excluded.placar_casa, placar_fora = excluded.placar_fora
      where jogos.placar_casa is null and excluded.placar_casa is not null
      returning (xmax = 0) as novo`;
    const novos = lidos.filter((j) => j.novo).length;
    console.log(`Banco pronto. Jogos novos: ${novos}. Placares preenchidos: ${lidos.length - novos}.`);
  });
}

principal()
  .catch((e) => {
    console.error("Não foi possível preparar o banco:", e.message);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
