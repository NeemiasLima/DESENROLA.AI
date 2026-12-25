import { Elo } from "@/components/ui/Elo";
import { site } from "@/config/site";
import { Abertura } from "@/features/abertura/Abertura";
import { Cortina } from "@/features/abertura/Cortina";
import { ArtilhariaPorLiga } from "@/features/artilharia/ArtilhariaPorLiga";
import { ChamadaCopa } from "@/features/chamada/ChamadaCopa";
import { Competicoes } from "@/features/competicoes/Competicoes";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { Experiencias } from "@/features/experiencias/Experiencias";
import { Equipe } from "@/features/equipe/Equipe";
import { listarEquipe } from "@/features/equipe/servico";
import { FaixaDePlacar } from "@/features/jogos/FaixaDePlacar";
import { montarConfrontos } from "@/features/jogos/confrontos";
import { Jogos } from "@/features/jogos/Jogos";
import { empacotar } from "@/features/jogos/pacote";
import { janela, listarJogos } from "@/features/jogos/servico";
import { Noticias } from "@/features/noticias/Noticias";
import { listarNoticias } from "@/features/noticias/servico";
import { Programacao } from "@/features/programacao/Programacao";
import { obterGrade } from "@/features/programacao/servico";
import { ListaDeVideos } from "@/features/videos/ListaDeVideos";
import { listarVideos } from "@/features/videos/servico";

export default async function PaginaInicial() {
  const [noticias, jogos, competicoes, grade, equipe, videos] = await Promise.all([
    listarNoticias(),
    listarJogos(),
    listarCompeticoes(),
    obterGrade(),
    listarEquipe(),
    listarVideos(),
  ]);
  // A página inicial leva só os últimos resultados e os próximos dois meses.
  const pacote = empacotar(janela(jogos, 4, 60));
  const comArtilharia = competicoes.filter((c) => c.artilharia.length > 0);

  const dadosEstruturados = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.nome,
    description: site.descricao,
    url: site.url,
    inLanguage: "pt-BR",
  };

  return (
    <>
      <Cortina />
      <Abertura equipe={equipe} pacote={pacote} />
      <FaixaDePlacar pacote={pacote} />
      <Jogos pacote={pacote} confrontos={montarConfrontos(jogos, competicoes)} />
      <Noticias noticias={noticias} />
      <Experiencias />
      <Competicoes competicoes={competicoes.filter((c) => c.id !== "copa-2026")} />
      {comArtilharia.length > 0 && (
        <section aria-labelledby="titulo-artilheiros" className="textura">
          <div className="secao conteiner">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="titulo-artilheiros" className="titulo-secao">Artilheiros</h2>
              <Elo href="/artilharia" className="botao botao-escuro mb-2">Artilharia completa</Elo>
            </div>
            <div className="mt-7">
              <ArtilhariaPorLiga competicoes={comArtilharia} />
            </div>
          </div>
        </section>
      )}
      <ChamadaCopa />
      {videos.length > 0 && (
        <section aria-labelledby="titulo-videos" className="textura">
          <div className="secao conteiner">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="titulo-videos" className="titulo-secao">Vídeos</h2>
              <Elo href="/videos" className="botao botao-escuro mb-2">Todos os vídeos</Elo>
            </div>
            <ListaDeVideos videos={videos.slice(0, 4)} />
          </div>
        </section>
      )}
      <Programacao grade={grade} equipe={equipe} />
      <Equipe equipe={equipe} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados) }} />
    </>
  );
}
