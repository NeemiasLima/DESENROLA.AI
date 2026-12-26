"use client";

import { Elo } from "@/components/ui/Elo";
import { useAgora } from "@/lib/agora";
import { emBrasilia, relogioEmBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Escudo } from "./Escudo";
import { useJogos } from "./aoVivo";
import type { Pacote } from "./pacote";
import { situacaoDe } from "./regras";
import type { Jogo } from "./tipos";

/** Placar corrido: últimos resultados e próximos jogos, como na TV. */
export function FaixaDePlacar({ pacote }: { pacote: Pacote }) {
  const agora = useAgora();
  const jogos = useJogos(pacote).filter((j) => !j.extra);
  if (agora === null) return <div className="h-[6.5rem] bg-preto-2" />;

  const hoje = emBrasilia(agora).dia;
  const encerrados = jogos.filter((j) => j.placar).slice(-4);
  const proximos = jogos.filter((j) => !j.aDefinir && situacaoDe(j, agora) !== "encerrado").slice(0, 12);

  return (
    <section aria-label="Placar" className="flex h-[6.5rem] border-y border-branco/12 bg-preto-2">
      <h2 className="relative z-10 hidden shrink-0 items-center bg-amarelo pl-[max(clamp(1.25rem,4vw,4rem),calc((100vw-92rem)/2+4rem))] pr-7 font-impacto text-2xl uppercase text-preto [clip-path:polygon(0_0,100%_0,calc(100%-1.1rem)_100%,0_100%)] sm:flex">
        Placar
      </h2>
      <ul className="rolagem-x flex flex-1">
        {[...proximos.slice(0, 5), ...encerrados, ...proximos.slice(5)].map((j) => (
          <li key={j.id} className="shrink-0 border-r border-branco/12">
            <Elo href="/jogos" className="flex h-full w-[11.75rem] flex-col justify-center gap-1 px-4 transition-colors hover:bg-grafite focus-visible:-outline-offset-2">
              <span className="flex justify-between text-xs text-cinza">
                <span>{j.competicao}</span>
                <Quando jogo={j} agora={agora} hoje={hoje} />
              </span>
              {[j.casa, j.fora].map((time, i) => (
                <span key={time.nome} className="flex items-center gap-2 font-interface text-sm font-bold leading-snug">
                  <Escudo time={time} className="size-5 text-[0.7rem]" />
                  <span className="truncate">{time.nome}</span>
                  {(j.placar ?? j.vivo?.placar) && (
                    <span className={`numeros ml-auto ${j.placar && j.placar[i] < j.placar[1 - i] ? "text-cinza" : ""}`}>{(j.placar ?? j.vivo!.placar)[i]}</span>
                  )}
                </span>
              ))}
            </Elo>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Quando({ jogo, agora, hoje }: { jogo: Jogo; agora: number; hoje: number }) {
  if (jogo.placar) return <span>Encerrado</span>;
  if (jogo.vivo) return <span className="numeros flex items-center gap-1.5 font-bold text-amarelo"><span aria-hidden className="ponto-vivo" />{jogo.vivo.tempo}</span>;
  if (situacaoDe(jogo, agora) === "em andamento") return <span className="font-bold text-amarelo">Em andamento</span>;
  const dia = rotuloDoDia(emBrasilia(jogo.inicio).dia, hoje);
  return (
    <span className="numeros">
      {dia.nome === "Hoje" ? "Hoje" : `${dia.nome} ${dia.numero}`} {relogioEmBrasilia(jogo.inicio)}
    </span>
  );
}
