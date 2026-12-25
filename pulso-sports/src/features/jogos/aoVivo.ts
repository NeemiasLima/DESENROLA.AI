"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { PartidaLida } from "./espn";
import { abrir, type Pacote } from "./pacote";
import type { Jogo } from "./tipos";

const INTERVALO = 30_000;
const previa = process.env.NEXT_PUBLIC_PREVIA === "1";
const VAZIO: PartidaLida[] = [];

/** Uma consulta só para a página inteira, a cada 30 segundos e com a aba aberta. */
let atuais = VAZIO;
const ouvintes = new Set<() => void>();
let relogio: ReturnType<typeof setInterval> | undefined;

async function buscar() {
  if (document.hidden) return;
  try {
    const resposta = await fetch("/api/placares");
    if (!resposta.ok) return;
    const novos = (await resposta.json()) as PartidaLida[];
    if (JSON.stringify(novos) === JSON.stringify(atuais)) return;
    atuais = novos;
    ouvintes.forEach((o) => o());
  } catch {
    // Sem conexão: fica o último placar conhecido.
  }
}

function assinar(ouvinte: () => void) {
  if (previa) return () => {};
  ouvintes.add(ouvinte);
  if (!relogio) {
    void buscar();
    relogio = setInterval(buscar, INTERVALO);
    document.addEventListener("visibilitychange", buscar);
  }
  return () => {
    ouvintes.delete(ouvinte);
    if (ouvintes.size) return;
    clearInterval(relogio);
    relogio = undefined;
    document.removeEventListener("visibilitychange", buscar);
  };
}

/** Os jogos do pacote com o placar do momento por cima. */
export function useJogos(pacote: Pacote): Jogo[] {
  const lidos = useSyncExternalStore(assinar, () => atuais, () => VAZIO);
  return useMemo(() => {
    const jogos = abrir(pacote);
    if (lidos.length === 0) return jogos;
    const porJogo = new Map(lidos.map((l) => [`${l.competicao}|${l.casa}|${l.fora}`, l]));
    return jogos.map((j) => {
      const l = porJogo.get(`${j.competicao}|${j.casa.oficial ?? j.casa.nome}|${j.fora.oficial ?? j.fora.nome}`);
      if (!l || j.placar || Math.abs(l.inicio - j.inicio) > 86_400_000) return j;
      return l.estado === "fim" ? { ...j, placar: l.placar } : { ...j, vivo: { placar: l.placar, tempo: l.tempo } };
    });
  }, [pacote, lidos]);
}
