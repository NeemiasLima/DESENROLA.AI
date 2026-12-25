"use client";

import { Elo } from "@/components/ui/Elo";
import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { useJogos } from "./aoVivo";
import type { Pacote } from "./pacote";
import { Partida } from "./Partida";
import { RodadaARodada } from "./RodadaARodada";
import { situacaoDe } from "./regras";

/** Próximos jogos com data certa e o campeonato inteiro, rodada a rodada. */
export function JogosDaCompeticao({ pacote }: { pacote: Pacote }) {
  const agora = useAgora();
  const base = agora ?? pacote.geradoEm;
  const hoje = emBrasilia(base).dia;
  const jogos = useJogos(pacote);
  const temRodadas = jogos.some((j) => j.rodada);
  const proximos = jogos.filter((j) => !j.placar && !j.aDefinir && situacaoDe(j, base) !== "encerrado").slice(0, temRodadas ? 5 : 10);
  // Com rodadas, sobram aqui só os resultados da edição anterior.
  const resultados = jogos.filter((j) => j.placar && !(temRodadas && j.rodada)).slice(-8).reverse();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-14">
      {[
        { titulo: "Próximos jogos", lista: proximos },
        { titulo: temRodadas ? "Últimos resultados de 2026" : "Resultados", lista: resultados },
      ].map(({ titulo, lista }) => {
        const dias = [...new Set(lista.map((j) => emBrasilia(j.inicio).dia))];
        return (
          lista.length > 0 && (
            <div key={titulo}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">{titulo}</h2>
                {titulo === "Próximos jogos" && <Elo href="/jogos" className="botao botao-preto mb-1">Calendário completo</Elo>}
              </div>
              {dias.map((d) => (
                <div key={d} className="mt-5">
                  <h3 className="rotulo first-letter:uppercase">{rotuloDoDia(d, hoje).completo}</h3>
                  <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-9">
                    {lista.filter((j) => emBrasilia(j.inicio).dia === d).map((j) => <Partida key={j.id} jogo={j} agora={agora} />)}
                  </ul>
                </div>
              ))}
            </div>
          )
        );
      })}
      {temRodadas && <RodadaARodada pacote={pacote} />}
    </div>
  );
}
