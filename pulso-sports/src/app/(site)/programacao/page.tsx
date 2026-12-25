import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { listarEquipe } from "@/features/equipe/servico";
import { Programacao } from "@/features/programacao/Programacao";
import { obterGrade } from "@/features/programacao/servico";

export const metadata: Metadata = {
  title: "Programação",
  description: "A grade da Pulso Sports, dia a dia, com programas, horários e apresentadores.",
  alternates: { canonical: "/programacao" },
};

export default async function PaginaDeProgramacao() {
  const [grade, equipe] = await Promise.all([obterGrade(), listarEquipe()]);
  return (
    <>
      <Topo titulo="Programação" texto="Do Primeiro Pulso ao Último Apito, todos os dias." imagem="/imagens/equipe/estudio.webp" />
      <Programacao grade={grade} equipe={equipe} semTitulo />
    </>
  );
}
