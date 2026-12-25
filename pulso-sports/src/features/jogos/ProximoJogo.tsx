"use client";

import { useAgora } from "@/lib/agora";
import { emBrasilia, horaEmBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Escudo } from "./Escudo";
import { useJogos } from "./aoVivo";
import type { Pacote } from "./pacote";
import { proximoJogo } from "./regras";

/** Cartão da abertura com o próximo jogo em destaque. */
export function ProximoJogo({ pacote }: { pacote: Pacote }) {
  const agora = useAgora();
  const jogos = useJogos(pacote);
  const jogo = agora === null ? undefined : proximoJogo(jogos, agora);
  if (agora === null || !jogo) return <div className="min-h-[9.5rem]" />;

  const dia = rotuloDoDia(emBrasilia(jogo.inicio).dia, emBrasilia(agora).dia);
  const quando = jogo.vivo ? `Ao vivo, ${jogo.vivo.tempo}` : jogo.inicio <= agora ? "Em andamento" : `${dia.nome}, ${horaEmBrasilia(jogo.inicio)}`;

  return (
    <a href="#jogos" className="block min-h-[9.5rem] rounded-[3px] bg-preto/85 p-4 transition-colors hover:bg-[#1c1c1c]">
      <span className="flex justify-between text-sm">
        <span className="font-semibold">{quando}</span>
        <span className="text-cinza">{jogo.competicao}</span>
      </span>
      {[jogo.casa, jogo.fora].map((time, i) => (
        <span key={time.nome} className="mt-2.5 flex items-center gap-3">
          <Escudo time={time} className="size-8" />
          <span className="manchete text-2xl">{time.nome}</span>
          {jogo.vivo && <span className="numeros ml-auto font-impacto text-2xl text-amarelo">{jogo.vivo.placar[i]}</span>}
        </span>
      ))}
      <span className="mt-2.5 block text-sm text-cinza">{jogo.transmissao ?? jogo.local}</span>
    </a>
  );
}
