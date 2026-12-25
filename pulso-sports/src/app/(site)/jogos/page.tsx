import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { Jogos } from "@/features/jogos/Jogos";
import { listarJogos } from "@/features/jogos/servico";

export const metadata: Metadata = {
  title: "Jogos e resultados",
  description: "Próximos jogos e resultados da Premier League, LaLiga, NBA e Copinha, com horários de Brasília e onde assistir.",
  alternates: { canonical: "/jogos" },
};

export default async function PaginaDeJogos() {
  return (
    <>
      <Topo titulo="Jogos" texto="Próximas partidas, resultados e onde assistir." imagem="/imagens/estadios/newcastle.webp" alt="St James' Park à noite, em Newcastle" />
      <Jogos jogos={await listarJogos()} completa />
    </>
  );
}
