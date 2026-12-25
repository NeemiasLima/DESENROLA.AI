"use client";

import { useState } from "react";
import { Elo } from "@/components/ui/Elo";
import type { Competicao } from "@/features/competicoes/tipos";
import { Pilulas } from "@/features/jogos/Pilulas";
import { Artilheiros } from "./Artilheiros";

/** Uma liga por vez, com os goleadores, cestinhas ou vencedores de cada uma. */
export function ArtilhariaPorLiga({ competicoes }: { competicoes: Competicao[] }) {
  const [id, setId] = useState(competicoes[0].id);
  const atual = competicoes.find((c) => c.id === id) ?? competicoes[0];
  return (
    <div>
      <Pilulas rotulo="Escolher a liga" opcoes={competicoes.map((c) => ({ valor: c.id, nome: c.nome }))} valor={atual.id} aoMudar={setId} escuro />
      <div className="mt-6" aria-live="polite">
        <Artilheiros key={atual.id} competicao={atual} />
      </div>
      <Elo href={`/competicoes/${atual.id}`} className="mt-5 inline-block font-bold underline decoration-amarelo decoration-2 underline-offset-8">
        Jogos e classificação: {atual.nome}
      </Elo>
    </div>
  );
}
