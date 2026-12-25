import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Topo } from "@/components/ui/Topo";
import { ListaDeNoticias } from "@/features/noticias/ListaDeNoticias";
import { listarCategorias, listarNoticias } from "@/features/noticias/servico";
import { paraSlug } from "@/lib/texto";

type Props = { params: Promise<{ categoria: string }> };

const acharCategoria = async (slug: string) => (await listarCategorias()).find((c) => paraSlug(c) === slug);

export async function generateStaticParams() {
  return (await listarCategorias()).map((c) => ({ categoria: paraSlug(c) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const nome = await acharCategoria(categoria);
  if (!nome) return {};
  return {
    title: `Notícias de ${nome}`,
    description: `Últimas notícias de ${nome} na Pulso Sports.`,
    alternates: { canonical: `/categorias/${categoria}` },
  };
}

export default async function PaginaDeCategoria({ params }: Props) {
  const { categoria } = await params;
  const nome = await acharCategoria(categoria);
  if (!nome) notFound();
  const [todas, categorias] = await Promise.all([listarNoticias(), listarCategorias()]);
  const noticias = todas.filter((n) => n.categoria === nome);
  return (
    <>
      <Topo titulo={nome} imagem={noticias[0]?.imagem ?? "/imagens/equipe/estudio.webp"} />
      <ListaDeNoticias noticias={noticias} categorias={categorias} atual={nome} />
    </>
  );
}
