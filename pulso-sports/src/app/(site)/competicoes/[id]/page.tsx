import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Topo } from "@/components/ui/Topo";
import { Artilheiros } from "@/features/artilharia/Artilheiros";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { CaminhoDaSelecao } from "@/features/copa/CaminhoDaSelecao";
import { ComoFunciona } from "@/features/copa/ComoFunciona";
import { COPA_FEMININA } from "@/features/copa/historia";
import { HistoriaDaCopa } from "@/features/copa/HistoriaDaCopa";
import { COPA_MASCULINA } from "@/features/copa/historiaMasculina";
import { CopaInterativa } from "@/features/copa/CopaInterativa";
import { Emblema, temEmblema } from "@/features/competicoes/Emblema";
import { AGENDA } from "@/features/competicoes/datas";
import { Datas } from "@/features/competicoes/Datas";
import { MataMataDaCopa } from "@/features/competicoes/MataMataDaCopa";
import { Tabela } from "@/features/competicoes/Tabela";
import { JogosDaCompeticao } from "@/features/jogos/JogosDaCompeticao";
import { empacotar } from "@/features/jogos/pacote";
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
  // A Copa tem grupos e mata-mata próprios no lugar da tabela única.
  const ehCopa = c.id === "copa-feminina-2027";
  const [jogos, noticias] = await Promise.all([listarJogos(), listarNoticias()]);
  const daCompeticao = jogos.filter((j) => j.competicao === c.nome);
  const relacionadas = noticias.filter((n) => n.competicao === c.id).slice(0, 3);

  return (
    <>
      <Topo
        titulo={c.nome}
        texto={c.resumo}
        imagem={c.imagem}
        alt={c.alt}
        emblema={temEmblema(c.id) && <Emblema id={c.id} className="max-h-full w-auto max-w-full object-left-bottom" />}
      />
      <div className="bg-preto">
        <div className="conteiner py-10 lg:py-14">
          <div className="grid gap-x-14 gap-y-3 lg:grid-cols-[auto_1fr] lg:items-baseline">
            <p className="tarja w-fit">{c.modalidade}</p>
            <p className="max-w-[80ch] text-lg text-branco/90">{c.sobre}</p>
          </div>
          {!ehCopa && (
            <>
              <h2 className="titulo-secao mt-10 text-[clamp(2rem,3.6vw,3.25rem)]!">Classificação</h2>
              <div className="mt-4">
                <Tabela competicao={c} />
              </div>
            </>
          )}
        </div>
        {c.id === "copa-2026" && <MataMataDaCopa jogos={daCompeticao} />}
        {AGENDA[c.id] && (
          <div className="conteiner pb-14">
            <Datas agenda={AGENDA[c.id]} />
          </div>
        )}
        {c.artilharia.length > 0 && (
          <div className="conteiner pb-14">
            <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">{c.artilhariaTitulo}</h2>
            <div className="mt-6">
              <Artilheiros competicao={c} />
            </div>
          </div>
        )}
      </div>
      {ehCopa && (
        <>
          <ComoFunciona />
          <CopaInterativa />
          <CaminhoDaSelecao />
          <HistoriaDaCopa copa={COPA_FEMININA} />
        </>
      )}
      {c.id === "copa-2026" && <HistoriaDaCopa copa={COPA_MASCULINA} />}
      {!ehCopa && daCompeticao.length > 0 && (
        <div className="claro emenda bg-branco text-preto">
          <div className="conteiner py-14">
            <JogosDaCompeticao pacote={empacotar(daCompeticao)} />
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
