import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { ListaDeCompeticoes } from "@/features/competicoes/ListaDeCompeticoes";
import { listarCompeticoes } from "@/features/competicoes/servico";

export const metadata: Metadata = {
  title: "Competições",
  description: "Classificação, artilharia e jogos das principais competições de futebol, basquete, vôlei e automobilismo.",
  alternates: { canonical: "/competicoes" },
};

export default async function PaginaDeCompeticoes() {
  return (
    <>
      <Topo titulo="Competições" texto="Classificação, artilharia, jogos e notícias de cada campeonato." imagem="/imagens/competicoes/copa.webp" alt="Maracanã lotado em jogo da Seleção" />
      <ListaDeCompeticoes competicoes={await listarCompeticoes()} />
    </>
  );
}
