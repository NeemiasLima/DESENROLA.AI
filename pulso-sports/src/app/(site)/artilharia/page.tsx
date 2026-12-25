import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { ArtilhariaPorLiga } from "@/features/artilharia/ArtilhariaPorLiga";
import { listarCompeticoes } from "@/features/competicoes/servico";

export const metadata: Metadata = {
  title: "Artilharia",
  description: "Goleadores, cestinhas e maiores pontuadores de todas as ligas, com os estaduais.",
  alternates: { canonical: "/artilharia" },
};

export default async function PaginaDeArtilharia() {
  const competicoes = (await listarCompeticoes()).filter((c) => c.artilharia.length > 0);
  return (
    <>
      <Topo titulo="Artilharia" texto="Goleadores, cestinhas e maiores pontuadores de cada liga." imagem="/imagens/jogadores/haaland-2026-largo.webp" alt="Erling Haaland em jogo do Manchester City" />
      {competicoes.length > 0 && (
        <div className="textura">
          <div className="conteiner py-10 lg:py-14">
            <ArtilhariaPorLiga competicoes={competicoes} />
          </div>
        </div>
      )}
    </>
  );
}
