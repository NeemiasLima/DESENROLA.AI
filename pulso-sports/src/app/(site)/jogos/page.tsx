import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { Calendario } from "@/features/jogos/Calendario";
import { empacotar } from "@/features/jogos/pacote";
import { listarJogos } from "@/features/jogos/servico";

export const metadata: Metadata = {
  title: "Jogos e resultados",
  description: "Calendário completo do Brasileirão 2027, Premier League, LaLiga, Champions League, NBA e Copa Feminina, com resultados e horários de Brasília.",
  alternates: { canonical: "/jogos" },
};

export default async function PaginaDeJogos() {
  return (
    <>
      <Topo titulo="Jogos" texto="A temporada inteira, por campeonato, time e dia." imagem="/imagens/estadios/newcastle.webp" alt="St James' Park à noite, em Newcastle" />
      <Calendario pacote={empacotar(await listarJogos())} />
    </>
  );
}
