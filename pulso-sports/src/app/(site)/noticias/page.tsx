import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { ListaDeNoticias } from "@/features/noticias/ListaDeNoticias";
import { listarCategorias, listarNoticias } from "@/features/noticias/servico";

export const metadata: Metadata = {
  title: "Notícias",
  description: "As últimas notícias de futebol, basquete, Fórmula 1, tênis e vôlei, com fontes indicadas em cada matéria.",
  alternates: { canonical: "/noticias" },
};

export default async function PaginaDeNoticias() {
  const [noticias, categorias] = await Promise.all([listarNoticias(), listarCategorias()]);
  return (
    <>
      <Topo titulo="Notícias" texto="Futebol, basquete, Fórmula 1, tênis e vôlei, com a fonte de cada informação." imagem={noticias[0]?.imagem ?? "/imagens/equipe/estudio.webp"} />
      <ListaDeNoticias noticias={noticias} categorias={categorias} />
    </>
  );
}
