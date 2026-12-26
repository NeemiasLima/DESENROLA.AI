import type { ItemDeBusca } from "@/components/layout/Busca";
import { Cabecalho } from "@/components/layout/Cabecalho";
import { Movimento } from "@/components/layout/Movimento";
import { Rodape } from "@/components/layout/Rodape";
import { VoltarAoInicio } from "@/components/layout/VoltarAoInicio";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { listarEquipe } from "@/features/equipe/servico";
import { listarNoticias } from "@/features/noticias/servico";

/** Páginas estáticas, refeitas a cada 5 minutos e sempre que o painel salva. */
export const revalidate = 300;

export default async function LayoutDoSite({ children }: { children: React.ReactNode }) {
  const [noticias, equipe, competicoes] = await Promise.all([listarNoticias(), listarEquipe(), listarCompeticoes()]);
  const indice: ItemDeBusca[] = [
    ...noticias.slice(0, 60).map((n) => ({ titulo: n.titulo, tipo: n.categoria, href: n.externo ?? `/noticias/${n.slug}`, texto: n.linhaFina })),
    ...competicoes.map((c) => ({
      titulo: c.nome,
      tipo: "Competição",
      href: `/competicoes/${c.id}`,
      texto: `${c.modalidade} ${c.tabela?.grupos.flatMap((g) => g.linhas.map((l) => l.nome)).join(" ") ?? ""} ${c.artilharia.map((a) => a.nome).join(" ")}`,
    })),
    ...equipe.map((p) => ({ titulo: p.nome, tipo: p.cargo, href: `/equipe#${p.id}`, texto: `${p.especialidade} ${p.programa}` })),
  ];
  return (
    <Movimento>
      <Cabecalho indice={indice} />
      <main id="conteudo">{children}</main>
      <Rodape />
      <VoltarAoInicio />
    </Movimento>
  );
}
