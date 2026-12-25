"use client";

import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Partida } from "./Partida";
import type { Jogo } from "./tipos";

/** Próximos jogos e últimos resultados de um campeonato, agrupados por dia. */
export function JogosDaCompeticao({ jogos }: { jogos: Jogo[] }) {
  const agora = useAgora();
  if (agora === null) return <div className="min-h-96" />;
  const hoje = emBrasilia(agora).dia;
  const proximos = jogos.filter((j) => !j.placar && emBrasilia(j.inicio).dia >= hoje).slice(0, 10);
  const resultados = jogos.filter((j) => j.placar).slice(-10).reverse();

  return (
    <>
      {[
        { titulo: "Próximos jogos", lista: proximos },
        { titulo: "Resultados", lista: resultados },
      ].map(({ titulo, lista }) => {
        const dias = [...new Set(lista.map((j) => emBrasilia(j.inicio).dia))];
        return (
          lista.length > 0 && (
            <div key={titulo} className="mb-12 last:mb-0">
              <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">{titulo}</h2>
              {dias.map((d) => (
                <div key={d} className="mt-5">
                  <h3 className="rotulo first-letter:uppercase">{rotuloDoDia(d, hoje).completo}</h3>
                  <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2.5">
                    {lista.filter((j) => emBrasilia(j.inicio).dia === d).map((j) => <Partida key={j.id} jogo={j} agora={agora} />)}
                  </ul>
                </div>
              ))}
            </div>
          )
        );
      })}
    </>
  );
}
