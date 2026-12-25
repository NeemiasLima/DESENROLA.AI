import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { ListaDeVideos } from "@/features/videos/ListaDeVideos";
import { listarVideos } from "@/features/videos/servico";

export const metadata: Metadata = {
  title: "Vídeos",
  description: "Melhores momentos, entrevistas e análises.",
  alternates: { canonical: "/videos" },
};

export default async function PaginaDeVideos() {
  return (
    <>
      <Topo titulo="Vídeos" texto="Melhores momentos, no canal de quem transmitiu." imagem="/imagens/estadios/everton.webp" alt="Hill Dickinson Stadium em dia de jogo" />
      <div className="conteiner pb-16 pt-8 sm:pt-10">
        <ListaDeVideos videos={await listarVideos()} comFiltro />
      </div>
    </>
  );
}
