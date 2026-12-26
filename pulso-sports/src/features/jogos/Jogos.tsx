"use client";

import { useState } from "react";
import { Elo } from "@/components/ui/Elo";
import { useAgora } from "@/lib/agora";
import { emBrasilia } from "@/lib/tempo";
import { FaixaDeDias } from "./FaixaDeDias";
import { useJogos } from "./aoVivo";
import type { Confronto } from "./confrontos";
import { JogoEmDestaque } from "./JogoEmDestaque";
import type { Pacote } from "./pacote";
import { Partida } from "./Partida";
import { Pilulas } from "./Pilulas";
import { porDiaDe, situacaoDe } from "./regras";

const TODOS = "Todos";
const DIAS_NA_FAIXA = 7;
/** Sem filtro, a página inicial mostra só o começo do dia: ligas principais primeiro. */
const NO_INICIO = 8;

/** Jogos dos próximos sete dias com partida, na página inicial. */
export function Jogos({ pacote, confrontos }: { pacote: Pacote; confrontos: Record<string, Confronto> }) {
  const agora = useAgora();
  const base = agora ?? pacote.geradoEm;
  const hoje = emBrasilia(base).dia;
  const [competicao, setCompeticao] = useState(TODOS);
  const [diaEscolhido, setDiaEscolhido] = useState<number | null>(null);

  const jogos = useJogos(pacote);
  const porDia = porDiaDe(jogos.filter((j) => !j.placar && (emBrasilia(j.inicio).dia >= hoje || situacaoDe(j, base) !== "encerrado")));
  const dias = [...porDia.keys()].slice(0, DIAS_NA_FAIXA);
  const dia = diaEscolhido !== null && dias.includes(diaEscolhido) ? diaEscolhido : dias[0];
  const doDia = porDia.get(dia) ?? [];
  const competicoes = [TODOS, ...new Set(doDia.map((j) => j.competicao))];
  const filtro = competicoes.includes(competicao) ? competicao : TODOS;
  const [aberto, setAberto] = useState(false);
  const escolhidos = doDia.filter((j) => filtro === TODOS || j.competicao === filtro).sort((a, b) => Number(!!a.extra) - Number(!!b.extra));
  const visiveis = filtro !== TODOS || aberto ? escolhidos : escolhidos.slice(0, NO_INICIO);

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className="claro emenda bg-branco text-preto">
      <div className="secao conteiner">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-jogos" className="titulo-secao">Jogos</h2>
          <Elo href="/jogos" className="botao botao-preto mb-2">Calendário completo</Elo>
        </div>
        <div className="surge mb-10 mt-7">
          <JogoEmDestaque pacote={pacote} confrontos={confrontos} />
        </div>
        {dias.length > 0 && (
          <FaixaDeDias dias={dias} dia={dia} hoje={hoje} total={(d) => porDia.get(d)?.length ?? 0} aoMudar={setDiaEscolhido} />
        )}
        {competicoes.length > 2 && (
          <div className="mt-4">
            <Pilulas rotulo="Filtrar por competição" opcoes={competicoes.map((c) => ({ valor: c, nome: c }))} valor={filtro} aoMudar={setCompeticao} />
          </div>
        )}
        <ul className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-9">
          {visiveis.map((j) => (
            <Partida key={j.id} jogo={j} agora={agora} />
          ))}
        </ul>
        {escolhidos.length > visiveis.length && (
          <button type="button" onClick={() => setAberto(true)} className="botao botao-preto mt-8">
            Ver os {escolhidos.length} jogos do dia
          </button>
        )}
        <p className="mt-5 text-sm text-cinza-escuro">Horários de Brasília. Horários e canais podem mudar; confira com a emissora.</p>
      </div>
    </section>
  );
}
