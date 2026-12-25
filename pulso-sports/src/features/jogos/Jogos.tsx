"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Filtros } from "@/components/ui/Filtros";
import { useAgora } from "@/lib/agora";
import { emBrasilia, rotuloDoDia } from "@/lib/tempo";
import { Brasao } from "./Brasao";
import { situacaoDe } from "./servico";
import { MODALIDADES, type Jogo, type Situacao } from "./tipos";

const OPCOES = ["Todos", ...MODALIDADES] as const;
const TODAS = "Todas as competições";

export function Jogos({ jogos }: { jogos: Jogo[] }) {
  const agora = useAgora();
  const tempo = agora === null ? null : emBrasilia(agora);
  const [dia, setDia] = useState(0);
  const [modalidade, setModalidade] = useState<(typeof OPCOES)[number]>("Todos");
  const [competicao, setCompeticao] = useState(TODAS);
  const [aberto, setAberto] = useState<string | null>(null);

  const doEsporte = jogos.filter((j) => modalidade === "Todos" || j.modalidade === modalidade);
  const competicoes = [TODAS, ...new Set(doEsporte.map((j) => j.competicao))];
  const filtrados = doEsporte.filter((j) => competicao === TODAS || j.competicao === competicao);
  const lista = filtrados.filter((j) => j.emDias === dia);
  const proximos = filtrados.filter((j) => j.emDias > dia).slice(0, 3);
  const nomeDoDia = (emDias: number) =>
    tempo
      ? rotuloDoDia(tempo.dia + emDias, tempo.dia)
      : { nome: emDias === 0 ? "Hoje" : emDias === 1 ? "Amanhã" : "", numero: "", completo: "" };

  return (
    <section id="jogos" aria-labelledby="titulo-jogos" className="claro bg-branco text-preto">
      <div className="secao conteiner">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 id="titulo-jogos" className="titulo-secao">
            A semana em jogo
          </h2>
          <p className="max-w-[38ch] border-l-4 border-amarelo pl-4 text-[0.9375rem] text-cinza-escuro lg:mb-3">
            <strong className="text-preto">Dados de demonstração.</strong> Times, competições, horários e placares são
            fictícios até a integração com uma fonte oficial.
          </p>
        </div>

        <div role="group" aria-label="Escolher o dia" className="rolagem-x -mx-5 mt-9 flex px-5 sm:mx-0 sm:px-0">
          {Array.from({ length: 7 }, (_, i) => {
            const rotulo = nomeDoDia(i);
            const total = filtrados.filter((j) => j.emDias === i).length;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={dia === i}
                onClick={() => {
                  setDia(i);
                  setAberto(null);
                }}
                className="group min-w-[5.4rem] flex-1 border-t-2 border-preto/15 px-2 py-3.5 text-center transition-colors hover:border-preto aria-pressed:border-preto aria-pressed:bg-preto aria-pressed:text-branco"
              >
                <span className="rotulo block min-h-[1.3em]">{rotulo.nome}</span>
                <span className="sr-only">{rotulo.completo}</span>
                <span className="numeros block min-h-[1.1em] font-impacto text-4xl leading-[1.15]">{rotulo.numero}</span>
                <span className="block text-xs text-cinza-escuro group-aria-pressed:text-cinza">
                  {total === 0 ? "sem jogos" : total === 1 ? "1 jogo" : `${total} jogos`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Filtros
            claro
            rotulo="Filtrar por modalidade"
            opcoes={OPCOES}
            valor={modalidade}
            aoMudar={(m) => {
              setModalidade(m);
              setCompeticao(TODAS);
            }}
          />
          <label className="relative flex items-center">
            <span className="sr-only">Filtrar por competição</span>
            <select
              value={competicao}
              onChange={(e) => setCompeticao(e.target.value)}
              className="rotulo h-11 w-full appearance-none border-b border-preto/30 bg-transparent pr-9 text-preto scheme-light sm:w-60"
            >
              {competicoes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden className="pointer-events-none absolute right-1" />
          </label>
        </div>

        <ul className="mt-5 grid gap-1.5" aria-live="polite">
          {lista.map((jogo) => (
            <Partida
              key={jogo.id}
              jogo={jogo}
              situacao={tempo ? situacaoDe(jogo, tempo.minutos) : "agendado"}
              aberta={aberto === jogo.id}
              aoAlternar={() => setAberto(aberto === jogo.id ? null : jogo.id)}
            />
          ))}
          {lista.length === 0 && (
            <li className="border-y border-preto/15 py-12">
              <p className="manchete text-3xl">Nenhum jogo neste dia com esse filtro.</p>
              {proximos[0] && (
                <button
                  type="button"
                  onClick={() => setDia(proximos[0].emDias)}
                  className="rotulo mt-3 flex min-h-11 items-center gap-2 underline decoration-amarelo decoration-2 underline-offset-8"
                >
                  Ir para o próximo <ArrowRight size={16} aria-hidden />
                </button>
              )}
            </li>
          )}
        </ul>

        {proximos.length > 0 && (
          <div className="mt-14">
            <h3 className="manchete text-4xl uppercase">Próximas partidas</h3>
            <ul className="mt-5 grid border-t-2 border-preto md:grid-cols-3">
              {proximos.map((j) => (
                <li key={j.id} className="border-b border-preto/15 md:border-b-0 md:border-r md:last:border-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDia(j.emDias);
                      setAberto(j.id);
                      document.getElementById("jogos")?.scrollIntoView();
                    }}
                    className="group flex w-full items-center gap-4 py-5 text-left md:px-5"
                  >
                    <span className="flex shrink-0">
                      <Brasao time={j.casa} className="w-9" />
                      <Brasao time={j.fora} className="-ml-2 w-9" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="manchete block text-xl">
                        {j.casa.nome} x {j.fora.nome}
                      </span>
                      <span className="numeros block text-sm text-cinza-escuro">
                        {nomeDoDia(j.emDias).nome}, {j.hora}, {j.competicao}
                      </span>
                    </span>
                    <ArrowRight size={18} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-1" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function Cores({ casa, fora }: { casa: string; fora: string }) {
  const metade = "absolute -inset-y-4 w-1/2 sm:-inset-y-5";
  return (
    <span aria-hidden className="absolute inset-0 -z-10 -skew-x-[10deg] opacity-45 transition-opacity duration-500 group-hover:opacity-100 sm:opacity-80">
      <span className={`${metade} left-0`} style={{ background: `linear-gradient(90deg, transparent, ${casa})` }} />
      <span className={`${metade} right-0`} style={{ background: `linear-gradient(270deg, transparent, ${fora})` }} />
      <span className="absolute -inset-y-4 left-1/2 w-0.5 bg-branco max-sm:opacity-40 sm:-inset-y-5" />
    </span>
  );
}

function Partida({
  jogo,
  situacao,
  aberta,
  aoAlternar,
}: {
  jogo: Jogo;
  situacao: Situacao;
  aberta: boolean;
  aoAlternar: () => void;
}) {
  const { casa, fora } = jogo;
  const encerrado = situacao === "encerrado";
  const idDetalhe = `detalhe-${jogo.id}`;

  return (
    <li className="overflow-hidden bg-preto text-branco">
      <button
        type="button"
        onClick={aoAlternar}
        aria-expanded={aberta}
        aria-controls={idDetalhe}
        className="group relative isolate grid w-full grid-cols-[4.2rem_1fr_auto] items-center gap-x-3 py-4 pl-4 pr-3 text-left focus-visible:-outline-offset-4 focus-visible:outline-amarelo! sm:grid-cols-[6rem_1fr_9rem_2.5rem] sm:gap-x-5 sm:py-5 sm:pl-7 sm:pr-5 lg:grid-cols-[7rem_11rem_1fr_9rem_2.5rem]"
      >
        <span className="numeros font-impacto text-[1.75rem] leading-none sm:text-4xl">{jogo.hora}</span>
        <span className="rotulo hidden lg:block">
          {jogo.competicao}
          <span className="block font-medium text-branco/70">{jogo.modalidade}</span>
        </span>
        {/* As cores dos dois times se encontram na diagonal da marca. */}
        <span className="relative grid gap-1.5 self-stretch sm:grid-cols-2 sm:items-center sm:gap-0">
          <Cores casa={casa.cor} fora={fora.cor} />
          <span className="flex items-center gap-2.5 sm:flex-row-reverse sm:gap-4 sm:pr-7">
            <Brasao time={casa} className="w-6 sm:w-9" />
            <span className="manchete text-xl sm:text-right sm:text-[1.7rem]">{casa.nome}</span>
          </span>
          <span className="flex items-center gap-2.5 sm:gap-4 sm:pl-7">
            <Brasao time={fora} className="w-6 sm:w-9" />
            <span className="manchete text-xl sm:text-[1.7rem]">{fora.nome}</span>
          </span>
        </span>
        <span className="text-right">
          {encerrado ? (
            <span className="numeros block font-impacto text-2xl leading-[1.15] sm:text-[2rem]">
              {jogo.placar[0]} <span className="text-cinza">-</span> {jogo.placar[1]}
            </span>
          ) : null}
          <span className={`rotulo block ${situacao === "em andamento" ? "text-amarelo" : "text-branco/80"}`}>
            {situacao === "em andamento" ? (
              <span className="inline-flex items-center gap-2">
                <span className="pisca size-2 rounded-full bg-amarelo" aria-hidden /> Em jogo
              </span>
            ) : encerrado ? (
              "Encerrado"
            ) : (
              "Agendado"
            )}
          </span>
        </span>
        <ChevronDown
          size={22}
          aria-hidden
          className={`hidden justify-self-end transition-transform duration-300 sm:block ${aberta ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={idDetalhe}
        inert={!aberta}
        className={`grid transition-[grid-template-rows] duration-400 ease-suave ${aberta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <dl className="grid gap-x-10 gap-y-4 border-t border-branco/12 px-4 py-6 sm:grid-cols-[1fr_1fr_2fr] sm:px-7">
            <div>
              <dt className="rotulo text-cinza">Competição</dt>
              <dd>
                {jogo.competicao}, {jogo.modalidade.toLowerCase()}
              </dd>
            </div>
            <div>
              <dt className="rotulo text-cinza">Local</dt>
              <dd>{jogo.local}</dd>
            </div>
            <div>
              <dt className="rotulo text-cinza">Por que ver</dt>
              <dd>{jogo.nota}</dd>
            </div>
          </dl>
        </div>
      </div>
    </li>
  );
}
