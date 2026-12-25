"use client";

import { useState } from "react";
import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Escudo } from "./Escudo";
import { useJogos } from "./aoVivo";
import type { Pacote } from "./pacote";
import { quandoAcontece, situacaoDe } from "./regras";
import type { Jogo, Time } from "./tipos";

/** Todas as rodadas do campeonato, uma de cada vez, em linhas enxutas. */
export function RodadaARodada({ pacote }: { pacote: Pacote }) {
  const agora = useAgora();
  const base = agora ?? pacote.geradoEm;
  const jogos = useJogos(pacote).filter((j) => j.rodada);
  const rodadas = [...new Set(jogos.map((j) => j.rodada!))].sort((a, b) => a - b);
  const [escolhida, setEscolhida] = useState<number | null>(null);
  if (rodadas.length === 0) return null;

  const proxima = jogos.find((j) => !j.placar && situacaoDe(j, base) !== "encerrado")?.rodada ?? rodadas.at(-1)!;
  const rodada = escolhida ?? proxima;
  const i = rodadas.indexOf(rodada);
  const daRodada = jogos.filter((j) => j.rodada === rodada);
  const botao = "botao botao-preto justify-center max-sm:px-3! disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Rodada a rodada</h2>
        <div className="flex w-full items-stretch gap-2 sm:w-auto">
          <button type="button" className={botao} disabled={i <= 0} onClick={() => setEscolhida(rodadas[i - 1])}>Anterior</button>
          <select
            aria-label="Escolher a rodada"
            value={rodada}
            onChange={(e) => setEscolhida(Number(e.target.value))}
            className="numeros min-h-12 min-w-0 flex-1 border-2 border-preto bg-branco px-3 font-interface font-extrabold"
          >
            {rodadas.map((r) => <option key={r} value={r}>Rodada {r}</option>)}
          </select>
          <button type="button" className={botao} disabled={i >= rodadas.length - 1} onClick={() => setEscolhida(rodadas[i + 1])}>Próxima</button>
        </div>
      </div>
      <ul className="mt-6 grid gap-x-10 lg:grid-cols-2" aria-live="polite">
        {daRodada.map((j) => <Linha key={j.id} jogo={j} hoje={emBrasilia(base).dia} />)}
      </ul>
    </div>
  );
}

function Linha({ jogo, hoje }: { jogo: Jogo; hoje: number }) {
  return (
    <li className="border-b border-preto/15 py-3.5">
      <p className="text-sm text-cinza-escuro first-letter:uppercase">
        {jogo.vivo ? <span className="font-bold text-preto">Ao vivo, {jogo.vivo.tempo}</span> : jogo.placar ? rotuloDoDia(emBrasilia(jogo.inicio).dia, hoje).completo : quandoAcontece(jogo)}
      </p>
      <p className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 font-interface text-[0.8125rem] font-extrabold tracking-tight min-[24rem]:text-sm sm:gap-3 sm:text-lg">
        <Lado time={jogo.casa} />
        <span className="numeros min-w-8 sm:min-w-10 text-center font-impacto text-xl font-normal">
          {(jogo.placar ?? jogo.vivo?.placar)?.join(" - ") ?? "x"}
        </span>
        <Lado time={jogo.fora} fora />
      </p>
    </li>
  );
}

function Lado({ time, fora = false }: { time: Time; fora?: boolean }) {
  return (
    <span className={`flex min-w-0 items-center gap-2 sm:gap-2.5 ${fora ? "" : "flex-row-reverse text-right"}`}>
      <Escudo time={time} emFundoClaro className="size-8 sm:size-9" />
      <span className="min-w-0 leading-tight hyphens-auto wrap-anywhere">{time.nome}</span>
    </span>
  );
}
