import type { Metadata } from "next";
import Image from "next/image";
import { Elo } from "@/components/ui/Elo";
import { Topo } from "@/components/ui/Topo";
import { publikkar, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Sobre a Pulso",
  description: "Quem somos, missão, visão, valores e a proposta editorial da Pulso Sports.",
  alternates: { canonical: "/sobre" },
};

const VALORES = [
  { nome: "Precisão", texto: "Placar, horário e número só entram depois de conferidos." },
  { nome: "Transparência", texto: "Toda notícia mostra de onde veio a informação." },
  { nome: "Paixão", texto: "Gostamos de esporte, e isso aparece no jeito de contar." },
  { nome: "Respeito", texto: "Atleta, torcida e adversário são tratados como gente." },
];

export default function PaginaSobre() {
  return (
    <>
      <Topo titulo="Sobre a Pulso" texto={site.assinatura} imagem="/imagens/equipe/grupo.webp" alt="A equipe da Pulso Sports reunida" />
      <div className="textura">
        <div className="conteiner grid gap-x-16 gap-y-12 py-14 lg:grid-cols-[1.2fr_1fr]">
          <section>
            <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Quem somos</h2>
            <div className="mt-5 max-w-[62ch] space-y-5 text-lg leading-relaxed text-branco/90">
              <p>
                A Pulso Sports nasceu em uma sala pequena, com seis pessoas e uma televisão ligada em cada parede. A ideia era
                cobrir esporte com a energia da arquibancada e o cuidado de uma redação.
              </p>
              <p>
                Hoje a equipe divide a grade entre futebol, basquete, Fórmula 1, tênis e vôlei. Tem noticiário de manhã, análise
                à tarde e transmissão à noite.
              </p>
              <p className="border-l-4 border-amarelo pl-4 text-base text-cinza">
                Esta é a história de uma empresa fictícia, criada pela {publikkar.nome} para este projeto. As notícias, os jogos e
                as classificações do site são reais.
              </p>
            </div>
          </section>
          <div className="grid content-start gap-2">
            <section className="bg-amarelo p-6 text-preto sm:p-8">
              <h2 className="inclinado font-impacto text-3xl uppercase">Missão</h2>
              <p className="mt-2 text-lg">Contar o que aconteceu no esporte com rapidez, clareza e fonte.</p>
            </section>
            <section className="bg-grafite p-6 sm:p-8">
              <h2 className="inclinado font-impacto text-3xl uppercase">Visão</h2>
              <p className="mt-2 text-lg">Ser o primeiro lugar que a torcida abre de manhã e o último antes de dormir.</p>
            </section>
          </div>
        </div>
      </div>
      <section className="claro emenda bg-branco text-preto">
        <div className="conteiner py-14">
          <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Valores</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALORES.map((v) => (
              <li key={v.nome} className="border-t-4 border-preto pt-4">
                <h3 className="inclinado font-impacto text-2xl uppercase">{v.nome}</h3>
                <p className="mt-1 text-cinza-escuro">{v.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="textura">
        <div className="conteiner grid items-center gap-x-16 gap-y-10 py-14 lg:grid-cols-2">
          <div>
            <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Proposta editorial</h2>
            <ul className="mt-5 max-w-[60ch] list-disc space-y-3 pl-5 text-branco/90 marker:text-amarelo">
              <li>O texto é nosso. Os fatos vêm de fontes citadas no fim de cada matéria.</li>
              <li>Negociação não é contratação: só damos como fechado o que o clube anunciou.</li>
              <li>Fotos levam o nome do autor e a licença.</li>
              <li>Erro corrigido é erro avisado. Encontrou um? Escreva para a redação.</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Elo href="/equipe" className="botao">Conheça a equipe</Elo>
              <Elo href="/contato" className="botao botao-escuro">Fale com a redação</Elo>
            </div>
          </div>
          <div className="relative aspect-[16/9] overflow-hidden bg-grafite">
            <Image src="/imagens/equipe/grupo.webp" alt="Os seis profissionais da Pulso Sports no estúdio" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-top" />
          </div>
        </div>
      </section>
    </>
  );
}
