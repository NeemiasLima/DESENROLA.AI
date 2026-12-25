import type { Metadata } from "next";
import { Topo } from "@/components/ui/Topo";
import { ListaDaEquipe } from "@/features/equipe/ListaDaEquipe";
import { listarEquipe } from "@/features/equipe/servico";

export const metadata: Metadata = {
  title: "Equipe",
  description: "Apresentadores, narradores, comentaristas e repórteres da Pulso Sports.",
  alternates: { canonical: "/equipe" },
};

export default async function PaginaDaEquipe() {
  return (
    <>
      <Topo titulo="Equipe" texto="Quem apresenta, narra, comenta e corre atrás da notícia." imagem="/imagens/equipe/grupo.webp" alt="A equipe da Pulso Sports reunida" />
      <ListaDaEquipe equipe={await listarEquipe()} />
      <p className="conteiner pb-14 text-sm text-cinza">Os profissionais são personagens fictícios, com retratos feitos por IA.</p>
    </>
  );
}
