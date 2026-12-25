import { Cabecalho } from "@/components/layout/Cabecalho";
import { ProvedorDoPainel } from "@/components/layout/Painel";
import { Rodape } from "@/components/layout/Rodape";
import { site } from "@/config/site";
import { Abertura } from "@/features/abertura/Abertura";
import { Cortina } from "@/features/abertura/Cortina";
import { ChamadaCopa } from "@/features/chamada/ChamadaCopa";
import { Competicoes } from "@/features/competicoes/Competicoes";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { Equipe } from "@/features/equipe/Equipe";
import { listarEquipe } from "@/features/equipe/servico";
import { Jogos } from "@/features/jogos/Jogos";
import { listarJogos } from "@/features/jogos/servico";
import { listarNoticias } from "@/features/noticias/servico";
import { Noticias } from "@/features/noticias/Noticias";
import { Programacao } from "@/features/programacao/Programacao";
import { obterGrade } from "@/features/programacao/servico";

export default async function PaginaInicial() {
  const [noticias, jogos, competicoes, grade, equipe] = await Promise.all([
    listarNoticias(),
    listarJogos(),
    listarCompeticoes(),
    obterGrade(),
    listarEquipe(),
  ]);

  const dadosEstruturados = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.nome,
    description: site.descricao,
    url: site.url,
    inLanguage: "pt-BR",
  };

  return (
    <ProvedorDoPainel noticias={noticias} equipe={equipe}>
      <Cortina />
      <Cabecalho noticias={noticias} equipe={equipe} competicoes={competicoes} />
      <main id="conteudo">
        <Abertura equipe={equipe} jogos={jogos} />
        <Jogos jogos={jogos} />
        <Noticias noticias={noticias} />
        <Competicoes competicoes={competicoes} />
        <ChamadaCopa />
        <Programacao grade={grade} equipe={equipe} />
        <Equipe equipe={equipe} />
      </main>
      <Rodape />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados) }} />
    </ProvedorDoPainel>
  );
}
