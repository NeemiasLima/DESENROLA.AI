import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Topo } from "@/components/ui/Topo";
import { Artilheiros } from "@/features/artilharia/Artilheiros";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { Tabela } from "@/features/competicoes/Tabela";
import { JogosDaCompeticao } from "@/features/jogos/JogosDaCompeticao";
import { listarJogos } from "@/features/jogos/servico";
import { CartaoDeNoticia } from "@/features/noticias/CartaoDeNoticia";
import { listarNoticias } from "@/features/noticias/servico";

type Props = { params: Promise<{ id: string }> };

const achar = async (id: string) => (await listarCompeticoes()).find((c) => c.id === id);

export async function generateStaticParams() {
  return (await listarCompeticoes()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await achar((await params).id);
  if (!c) return {};
  return { title: c.nome, description: `${c.nome}: ${c.resumo}`, alternates: { canonical: `/competicoes/${c.id}` } };
}

export default async function PaginaDaCompeticao({ params }: Props) {
  const c = await achar((await params).id);
  if (!c) notFound();
  const [jogos, noticias] = await Promise.all([listarJogos(), listarNoticias()]);
  const daCompeticao = jogos.filter((j) => j.competicao === c.nome);
  const relacionadas = noticias.filter((n) => n.competicao === c.id).slice(0, 3);

  return (
    <>
      <Topo titulo={c.nome} texto={c.resumo} imagem={c.imagem} alt={c.alt} />
      <div className="textura">
        <div className="conteiner grid gap-x-14 gap-y-10 py-10 lg:grid-cols-[1fr_1.4fr] lg:py-14">
          <div>
            <p className="tarja">{c.modalidade}</p>
            <h2 className="inclinado mt-4 font-impacto text-3xl uppercase">Como funciona</h2>
            <p className="mt-3 max-w-[56ch] text-branco/90">{c.sobre}</p>
          </div>
          <Tabela competicao={c} />
        </div>
        {c.artilharia.length > 1 && (
          <div className="conteiner pb-14">
            <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Artilharia</h2>
            <div className="mt-6">
              <Artilheiros competicao={c} />
            </div>
          </div>
        )}
      </div>
      {daCompeticao.length > 0 && (
        <div className="claro emenda bg-branco text-preto">
          <div className="conteiner py-14">
            <JogosDaCompeticao jogos={daCompeticao} />
          </div>
        </div>
      )}
      {relacionadas.length > 0 && (
        <section className="textura">
          <div className="conteiner py-14">
            <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Notícias</h2>
            <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {relacionadas.map((n) => <CartaoDeNoticia key={n.slug} noticia={n} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
