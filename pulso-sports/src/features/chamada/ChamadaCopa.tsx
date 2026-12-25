"use client";

import Image from "next/image";
import { Elo } from "@/components/ui/Elo";
import { Bandeira } from "@/features/copa/Bandeira";
import { JOGOS_DE_GRUPO, SEDES, SELECOES } from "@/features/copa/dados";
import { quando } from "@/features/copa/data";
import { useAgora } from "@/lib/agora";
import { diasAte } from "@/lib/tempo";

const ABERTURA_DA_COPA = "2027-06-24";
const JOGOS_DO_BRASIL = JOGOS_DE_GRUPO.filter((j) => j.casa === "bra" || j.fora === "bra");

/**
 * Do elenco de dezembro de 2026, as três em Alemanha x Brasil de 2023.
 * A ordem é a de sobreposição: ninguém fica com o rosto coberto.
 */
const JOGADORAS = [
  { nome: "Geyse", foto: "geyse.webp", largura: 407, lugar: "left-[1%] h-[92%]" },
  { nome: "Adriana", foto: "adriana.webp", largura: 647, lugar: "left-[21%] h-full" },
  { nome: "Ary Borges", foto: "ary.webp", largura: 594, lugar: "right-0 h-[90%]" },
];

/** Contagem para a Copa Feminina, com a Seleção e os três jogos já marcados. */
export function ChamadaCopa() {
  const agora = useAgora();
  const dias = agora === null ? null : diasAte(ABERTURA_DA_COPA, agora);

  return (
    <section aria-labelledby="titulo-chamada" className="chamada emenda bg-amarelo text-preto">
      <div className="relative isolate overflow-clip">
        <div aria-hidden className="painel-do-rio absolute inset-x-0 bottom-0 -z-10 h-[27rem] sm:h-[39rem] lg:inset-y-0 lg:left-[41%] lg:h-auto">
          <div>
            <Image src="/imagens/selecao/rio.webp" alt="" fill sizes="(min-width: 1024px) 70vw, 130vw" className="arte-do-rio object-cover" />
          </div>
        </div>
        <div className="conteiner grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)]">
          <div className="pb-9 pt-14 lg:pb-16 lg:pt-20 xl:pb-24 xl:pt-28">
            <div className="flex items-end gap-6">
              <Image src="/imagens/selecao/cbf.webp" alt="Escudo da Seleção Brasileira Feminina" width={300} height={430} sizes="8rem" className="h-32 w-auto sm:h-40" />
              <Image src="/imagens/ligas/copa-feminina-2027.webp" alt="Emblema da Copa do Mundo Feminina Brasil 2027" width={161} height={360} sizes="6rem" className="h-32 w-auto sm:h-40" />
            </div>
            <h2 id="titulo-chamada" className="titulo-secao mt-6">Copa Feminina no Brasil</h2>
            <p className="mt-2 max-w-[34ch] text-xl">
              {dias === null ? "\u00a0" : dias === 0 ? "O torneio já começou." : `Faltam ${dias} dias para a abertura, em 24 de junho de 2027.`}
            </p>
            <Elo href="/competicoes/copa-feminina-2027" className="botao botao-preto mt-6">
              Grupos e mata-mata em 3D
            </Elo>
            <Elo href="/competicoes/copa-feminina-2027#historia" className="mt-5 block w-fit font-bold underline underline-offset-4">
              Ver a história das Copas
            </Elo>
          </div>
          <div className="relative h-[25rem] self-end sm:h-[36rem] lg:h-[27rem] xl:h-[34rem]">
            <div className="absolute inset-x-0 bottom-0 mx-auto h-[19rem] max-w-[25rem] sm:h-[30rem] sm:max-w-[38rem] lg:h-full lg:max-w-none">
              {JOGADORAS.map((j) => (
                <Image
                  key={j.nome}
                  src={`/imagens/selecao/${j.foto}`}
                  alt={`${j.nome}, da Seleção Brasileira`}
                  width={j.largura}
                  height={1000}
                  sizes="(min-width: 1024px) 24rem, 15rem"
                  className={`absolute bottom-0 w-auto max-w-none drop-shadow-[0_0_16px_rgb(0_0_0/.7)] ${j.lugar}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="relative bg-preto text-branco">
        <div className="conteiner py-8">
          <h3 className="inclinado font-impacto text-2xl uppercase">Jogos do Brasil na primeira fase</h3>
          <ul className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-3">
            {JOGOS_DO_BRASIL.map((j) => {
              const rival = SELECOES[j.casa === "bra" ? j.fora : j.casa];
              return (
                <li key={j.numero} className="border-t-4 border-amarelo pt-3">
                  <span className="font-impacto text-2xl text-amarelo">{quando(j.inicio)}</span>
                  <span className="mt-1 flex items-center gap-2.5">
                    <Bandeira codigos={rival.bandeiras} className="h-6 w-9" />
                    <span className="manchete text-2xl">{rival.nome}</span>
                  </span>
                  <span className="mt-1 block text-[0.9375rem] text-cinza">
                    {SEDES[j.sede].estadio}, {SEDES[j.sede].cidade}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
