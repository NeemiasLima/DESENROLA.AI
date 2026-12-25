"use client";

import Image from "next/image";
import { useAgora } from "@/lib/agora";
import { emBrasilia, relogioEmBrasilia, rotuloDoDia } from "@/lib/tempo";
import { useJogos } from "./aoVivo";
import { chaveDoConfronto, type Confronto, type Numeros, type Resultado } from "./confrontos";
import { Escudo } from "./Escudo";
import type { Pacote } from "./pacote";
import { proximoJogo } from "./regras";
import type { Jogo, Time } from "./tipos";

const NOME_DO_RESULTADO: Record<Resultado, string> = { V: "vitória", E: "empate", D: "derrota" };
/** O que comparar, na ordem; entra quem a tabela da competição tiver. */
const COMPARAR: [coluna: string, nome: string][] = [["Pts", "Pontos"], ["V", "Vitórias"], ["GP", "Gols marcados"], ["GC", "Gols sofridos"], ["Aprov.", "Aproveitamento"]];

/** O jogo do momento em quadro grande: estádio, atletas, placar ou contagem e números da temporada. */
export function JogoEmDestaque({ pacote, confrontos }: { pacote: Pacote; confrontos: Record<string, Confronto> }) {
  const agora = useAgora();
  const jogos = useJogos(pacote);
  const jogo = agora === null ? undefined : proximoJogo(jogos, agora);
  if (agora === null || !jogo) return <div className="min-h-[34rem] bg-preto-2 lg:min-h-[38rem]" />;
  const confronto = confrontos[chaveDoConfronto(jogo)];

  return (
    <article aria-label={`Jogo em destaque: ${jogo.casa.nome} x ${jogo.fora.nome}`} className="relative isolate flex min-h-[34rem] flex-col overflow-clip bg-preto text-branco lg:min-h-[38rem]">
      <Cenario jogo={jogo} />
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-8">
        <span className="tarja">{jogo.vivo ? "Ao vivo" : jogo.inicio <= agora ? "Em andamento" : "Jogo em destaque"}</span>
        <span className="rotulo text-branco/90">{jogo.competicao}{jogo.rodada ? `, rodada ${jogo.rodada}` : ""}</span>
      </div>

      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 px-5 sm:gap-x-8 sm:px-8 lg:mx-auto lg:w-[58%] lg:px-0">
        <Lado time={jogo.casa} />
        <Centro jogo={jogo} agora={agora} />
        <Lado time={jogo.fora} />
      </div>

      <div className="relative mt-auto w-full px-5 pb-6 pt-10 sm:px-8 sm:pb-8 lg:mx-auto lg:w-[42%] lg:px-0">
        {confronto && <Comparacao jogo={jogo} confronto={confronto} />}
        <p className="mt-5 text-center text-sm text-branco/80">{[jogo.destaque?.replace(/\.$/, ""), jogo.local, jogo.transmissao].filter(Boolean).join(". ") || "Canal não divulgado"}</p>
      </div>
    </article>
  );
}

function Cenario({ jogo: { casa, fora } }: { jogo: Jogo }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <span className="absolute inset-0" style={{ background: `linear-gradient(105deg, ${casa.cor} 0 49.8%, ${fora.cor} 50.2%)` }} />
      {casa.foto && <Image key={casa.foto} src={casa.foto} alt="" fill sizes="100vw" className="plano-lento object-cover opacity-35 mix-blend-luminosity" />}
      <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgb(8_8_8/.82),rgb(8_8_8/.28)_62%,rgb(8_8_8/.5))]" />
      <span className="textura absolute inset-0" />
      {([casa, fora] as const).map(
        (time, i) =>
          time.jogador && (
            <span key={time.jogador.foto} className={`atleta absolute bottom-[34%] h-[52%] w-[50%] sm:bottom-0 sm:h-[78%] sm:w-[34%] lg:h-[94%] ${i ? "atleta-fora -right-[7%] sm:right-0" : "-left-[7%] sm:left-0"}`}>
              <Image src={`/imagens/recortes/${time.jogador.foto}`} alt="" fill sizes="(min-width: 1024px) 30rem, 45vw" className="object-contain object-bottom drop-shadow-[0_8px_30px_rgb(0_0_0/.6)] max-lg:opacity-55" />
            </span>
          ),
      )}
      <span className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-preto from-45% to-transparent lg:h-[70%] lg:from-0% lg:bg-[radial-gradient(ellipse_52%_100%_at_50%_100%,#080808_45%,transparent)]" />
    </div>
  );
}

function Lado({ time }: { time: Time }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Escudo time={time} className="escudo-vivo size-20 sm:size-28 lg:size-36" />
      <span className="manchete text-2xl sm:text-4xl">{time.nome}</span>
    </div>
  );
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

function Centro({ jogo, agora }: { jogo: Jogo; agora: number }) {
  if (jogo.vivo) {
    return (
      <div className="text-center" aria-live="polite">
        <span className="numeros inclinado block whitespace-nowrap font-impacto text-[clamp(3rem,8vw,6.5rem)] leading-none">
          {jogo.vivo.placar[0]}<span className="mx-[0.12em] text-amarelo">-</span>{jogo.vivo.placar[1]}
        </span>
        <span className="numeros mt-3 inline-flex items-center gap-2 font-interface text-sm font-extrabold text-amarelo sm:text-lg"><span aria-hidden className="ponto-vivo" />{jogo.vivo.tempo}</span>
      </div>
    );
  }
  const falta = Math.max(0, Math.ceil((jogo.inicio - agora) / 60_000));
  const horas = Math.floor(falta / 60);
  return (
    <div className="text-center">
      <span className="rotulo block text-branco/85">{rotuloDoDia(emBrasilia(jogo.inicio).dia, emBrasilia(agora).dia).nome}</span>
      <span className="numeros inclinado block font-impacto text-[clamp(2.75rem,7vw,5.75rem)] leading-[1.1]">{relogioEmBrasilia(jogo.inicio)}</span>
      {falta > 0 && (
        <span className="numeros block text-sm text-amarelo sm:text-base">{horas >= 24 ? `Faltam ${Math.floor(horas / 24)} dias` : `Faltam ${horas ? `${horas}h${doisDigitos(falta % 60)}` : `${falta} min`}`}</span>
      )}
    </div>
  );
}

function Comparacao({ jogo, confronto: { casa, fora } }: { jogo: Jogo; confronto: Confronto }) {
  const linhas = COMPARAR.filter(([c]) => casa.valores[c] && fora.valores[c]).slice(0, 4);
  return (
    <div>
      <div className="flex justify-between gap-4 text-sm">
        {([casa, fora] as const).map((n, i) => <Fase key={i} numeros={n} time={i ? jogo.fora : jogo.casa} invertido={i === 1} />)}
      </div>
      {linhas.length > 0 && (
        <dl className="mt-4 grid gap-2.5">
          {linhas.map(([coluna, nome]) => {
            const [a, b] = [casa, fora].map((n) => Number(n.valores[coluna].replace(/[%,+]/g, "")) || 0);
            return (
              <div key={coluna} className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center gap-3">
                <dd className="numeros font-impacto text-xl">{casa.valores[coluna]}</dd>
                <dt className="text-center text-xs font-semibold text-branco/85">
                  {nome}
                  <span aria-hidden className="mt-1 flex h-1.5 gap-1">
                    <span className="flex flex-1 justify-end bg-branco/15"><span className="barra-cresce origin-right bg-amarelo" style={{ width: `${(100 * a) / Math.max(a, b, 1)}%` }} /></span>
                    <span className="flex flex-1 bg-branco/15"><span className="barra-cresce origin-left bg-branco" style={{ width: `${(100 * b) / Math.max(a, b, 1)}%` }} /></span>
                  </span>
                </dt>
                <dd className="numeros text-right font-impacto text-xl">{fora.valores[coluna]}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}

function Fase({ numeros, time, invertido }: { numeros: Numeros; time: Time; invertido: boolean }) {
  return (
    <div className={invertido ? "text-right" : ""}>
      {numeros.posicao && <p className="font-semibold">{numeros.posicao}º{numeros.grupo ? <span className="max-sm:hidden">, {numeros.grupo}</span> : " na tabela"}</p>}
      {numeros.ultimos.length > 0 && (
        <p className={`mt-1.5 flex gap-1 ${invertido ? "justify-end" : ""}`}>
          <span className="sr-only">Últimos resultados de {time.nome}: {numeros.ultimos.map((u) => NOME_DO_RESULTADO[u]).join(", ")}</span>
          {numeros.ultimos.map((u, i) => (
            <span key={i} aria-hidden className={`grid size-6 place-items-center text-xs font-extrabold ${u === "V" ? "bg-amarelo text-preto" : u === "E" ? "bg-branco/75 text-preto" : "bg-grafite text-branco"}`}>{u}</span>
          ))}
        </p>
      )}
    </div>
  );
}
