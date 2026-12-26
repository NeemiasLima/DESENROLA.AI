import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { Elo } from "@/components/ui/Elo";
import { site } from "@/config/site";
import { CartaoDeNoticia } from "@/features/noticias/CartaoDeNoticia";
import { ORIGEM } from "@/features/noticias/agenciaBrasil";
import { Compartilhar } from "@/features/noticias/Compartilhar";
import { listarNoticias, listarNoticiasDaRedacao, obterNoticia } from "@/features/noticias/servico";
import { dataPorExtenso } from "@/lib/tempo";
import { paraSlug } from "@/lib/texto";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await listarNoticiasDaRedacao()).slice(0, 50).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await obterNoticia((await params).slug);
  if (!n) return {};
  return {
    title: n.titulo,
    description: n.linhaFina,
    alternates: { canonical: n.autor ? n.fontes[0].url : `/noticias/${n.slug}` },
    openGraph: { type: "article", title: n.titulo, description: n.linhaFina, publishedTime: n.data, images: [{ url: n.imagem, alt: n.alt }] },
  };
}

export default async function PaginaDaNoticia({ params }: Props) {
  const { slug } = await params;
  const n = await obterNoticia(slug);
  if (!n) {
    // Texto da Agência Brasil que já saiu do feed: manda para o original.
    const antiga = /^ab-(\d{4}-\d{2})-([a-z0-9-]+)$/.exec(slug);
    if (antiga) redirect(`${ORIGEM}${antiga[1]}/${antiga[2]}`);
    notFound();
  }
  const outras = (await listarNoticias()).filter((o) => o.slug !== n.slug);
  const relacionadas = [
    ...outras.filter((o) => o.competicao && o.competicao === n.competicao),
    ...outras.filter((o) => o.categoria === n.categoria),
    ...outras,
  ].filter((o, i, lista) => lista.indexOf(o) === i).slice(0, 3);

  const dadosEstruturados = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: n.titulo,
    description: n.linhaFina,
    datePublished: n.data,
    image: [new URL(n.imagem, site.url).href],
    articleSection: n.categoria,
    inLanguage: "pt-BR",
    author: { "@type": "Organization", name: n.autor ?? `Redação ${site.nome}` },
    publisher: { "@type": "Organization", name: site.nome },
  };

  return (
    <>
      <article>
        <header className="relative isolate flex min-h-[30rem] items-end overflow-hidden sm:min-h-[38rem]">
          <Image src={n.imagem} alt={n.alt} fill preload sizes="100vw" className="-z-10 object-cover object-[50%_25%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/55 via-40% to-preto/40" />
          <div aria-hidden className="textura absolute inset-0 -z-10" />
          <div className="conteiner pb-8 pt-28">
            <Elo href={`/categorias/${paraSlug(n.categoria)}`} className="tarja text-sm">{n.categoria}</Elo>
            <h1 className="inclinado mt-4 max-w-[22ch] font-impacto text-[clamp(2.4rem,6vw,5.25rem)] uppercase leading-[1.13] text-balance">{n.titulo}</h1>
            <p className="mt-4 max-w-[60ch] text-lg text-branco/90 sm:text-xl">{n.linhaFina}</p>
          </div>
        </header>
        <div className="mx-auto max-w-[46rem] px-5 pb-14 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-branco/15 pb-5 text-sm text-cinza">
            <p>
              {n.autor ?? "Redação Pulso Sports"}, <time dateTime={n.data}>{dataPorExtenso(n.data)}</time>
              {n.credito.texto && (
                <span className="block">
                  Foto:{" "}
                  {n.credito.url ? (
                    <a href={n.credito.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-branco">{n.credito.texto}</a>
                  ) : (
                    n.credito.texto
                  )}
                </span>
              )}
            </p>
            <Compartilhar titulo={n.titulo} />
          </div>
          <div className="mt-8 space-y-6 text-[1.125rem] leading-[1.75]">
            {n.corpo.map((paragrafo, i) => (
              <p key={i} className={i === 0 ? "text-xl leading-[1.65] text-branco" : "text-branco/90"}>{paragrafo}</p>
            ))}
          </div>
          {n.fontes.length > 0 && (
            <p className="mt-9 border-t border-branco/15 pt-5 text-sm leading-7 text-cinza">
              Com informações de{" "}
              {n.fontes.map((f, i) => (
                <span key={f.url}>
                  {i > 0 && (i === n.fontes.length - 1 ? " e " : ", ")}
                  <a href={f.url} target="_blank" rel="noreferrer" className="text-branco underline underline-offset-4 hover:text-amarelo">{f.nome}</a>
                </span>
              ))}
              .
            </p>
          )}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, "\\u003c") }} />
      </article>
      {relacionadas.length > 0 && (
        <aside aria-labelledby="titulo-relacionadas" className="textura border-t border-branco/12 bg-preto-2">
          <div className="conteiner py-12">
            <h2 id="titulo-relacionadas" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Leia também</h2>
            <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {relacionadas.map((o) => <CartaoDeNoticia key={o.slug} noticia={o} />)}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
