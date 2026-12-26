import Image from "next/image";
import { relogioEmBrasilia } from "@/lib/tempo";
import { Escudo } from "./Escudo";
import { linksDe } from "./links";
import { quandoAcontece, situacaoDe } from "./regras";
import type { Jogo, Time } from "./tipos";

const COR_DA_LIGA: Record<string, string> = {
  "Brasileirão": "#16a34a",
  "Champions League": "#38bdf8",
  "Copa Feminina 2027": "#f5d400",
  "Copa 2026": "#e11d48",
  Superliga: "#f97316",
  "Premier League": "#8b5cf6",
  LaLiga: "#ef4444",
  NBA: "#3b82f6",
  Copinha: "#22c55e",
  Paulista: "#dc2626",
  Carioca: "#0ea5e9",
  Mineiro: "#a16207",
  "Gaúcho": "#15803d",
  Paranaense: "#0891b2",
  Baiano: "#2563eb",
  Cearense: "#ea580c",
  Goiano: "#65a30d",
};

/** Onde fica o clarão: no meio da área dos jogadores. */
const DIVISA = "[--divisa:calc(100%-4.9rem)] sm:[--divisa:calc(100%-8rem)] lg:[--divisa:calc(100%-12.5rem)]";

/** Um jogo: horário, liga, escudos e um jogador de cada time, frente a frente. */
export function Partida({ jogo, agora }: { jogo: Jogo; agora: number | null }) {
  const { casa, fora } = jogo;
  const placar = jogo.placar ?? jogo.vivo?.placar;
  const situacao = agora === null ? "agendado" : situacaoDe(jogo, agora);

  return (
    <li>
      <details className="group rounded-xl bg-preto text-branco sm:rounded-2xl">
        <summary className={`relative isolate grid min-h-[8.25rem] cursor-pointer list-none grid-cols-[minmax(0,1fr)_9.75rem] items-center gap-x-1 rounded-xl py-3 group-open:rounded-b-none sm:rounded-2xl pl-4 focus-visible:-outline-offset-4 focus-visible:outline-amarelo! sm:min-h-[9rem] sm:grid-cols-[minmax(0,1fr)_15.5rem] sm:pl-6 lg:min-h-[9.5rem] lg:grid-cols-[5.5rem_10.5rem_1fr_24.5rem] lg:gap-x-4 [&::-webkit-details-marker]:hidden ${DIVISA}`}>
          <Fundo jogo={jogo} />

          <span className="flex items-center gap-3 max-lg:col-start-1 lg:contents">
            <span className="numeros font-interface text-xl font-extrabold tracking-tight lg:text-[1.7rem]">
              {jogo.placar ? "Fim" : jogo.vivo ? <span className="block text-base leading-tight text-amarelo lg:text-xl">{jogo.vivo.tempo}</span> : jogo.aDefinir ? <span className="block text-sm uppercase leading-tight tracking-normal lg:w-min lg:text-base">A definir</span> : relogioEmBrasilia(jogo.inicio)}
            </span>
            <span className="flex items-center gap-2 whitespace-nowrap font-interface text-[0.6875rem] font-bold uppercase sm:tracking-wide lg:text-[0.8125rem]">
              <span aria-hidden className="size-2.5 shrink-0 rounded-[3px] max-sm:hidden" style={{ background: COR_DA_LIGA[jogo.competicao] ?? "#a0a0a0" }} />
              {jogo.competicao}
            </span>
          </span>

          <span className="min-w-0 max-lg:col-start-1 max-lg:mt-2.5">
            <span className="flex flex-col gap-1.5 font-interface text-[1.0625rem] font-extrabold leading-tight tracking-tight lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-3 lg:text-[1.5rem]">
              <Lado time={casa} gols={placar?.[0]} />
              {placar ? (
                <span className="numeros inclinado w-fit bg-branco px-3 font-impacto text-3xl leading-[1.35] text-preto max-lg:hidden">
                  {placar.join(" - ")}
                </span>
              ) : (
                <span aria-hidden className="font-normal text-branco/60 max-lg:hidden">x</span>
              )}
              <Lado time={fora} gols={placar?.[1]} invertido />
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] text-branco/85 sm:text-sm">
              {situacao === "em andamento" && (
                <span className="rounded bg-amarelo px-2 py-0.5 font-interface text-[0.6875rem] font-extrabold uppercase text-preto">{jogo.vivo ? "Ao vivo" : "Em andamento"}</span>
              )}
              {legenda(jogo)}
              {jogo.selo && (
                <span className="rounded bg-amarelo px-2 py-0.5 font-interface text-[0.6875rem] font-extrabold uppercase text-preto">{jogo.selo}</span>
              )}
            </span>
          </span>

          <span className="relative col-start-2 row-start-1 row-end-3 h-full self-stretch lg:col-start-4 lg:row-end-2">
            <Jogador time={casa} lado="casa" />
            <Jogador time={fora} lado="fora" />
          </span>
        </summary>
        <Detalhes jogo={jogo} />
      </details>
    </li>
  );
}

function legenda(jogo: Jogo) {
  if (jogo.placar) return jogo.rodada ? `Rodada ${jogo.rodada}` : "Encerrado";
  if (jogo.aDefinir) return `Rodada ${jogo.rodada}. ${quandoAcontece(jogo)}`;
  return jogo.transmissao ?? (jogo.rodada ? `Rodada ${jogo.rodada}` : (jogo.local ?? "Canal não divulgado"));
}

function Lado({ time, gols, invertido = false }: { time: Time; gols?: number; invertido?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 lg:gap-3 ${invertido ? "lg:flex-row-reverse" : ""}`}>
      <Escudo time={time} className="escudo-vivo size-7 sm:size-8 lg:size-12" />
      {time.nome}
      {gols !== undefined && <span className="numeros bg-branco px-1.5 font-impacto text-lg leading-tight text-preto lg:hidden">{gols}</span>}
    </span>
  );
}

/** Estádio do mandante à esquerda; atrás dos jogadores, só a cor de cada time. */
function Fundo({ jogo }: { jogo: Jogo }) {
  const { casa, fora } = jogo;
  return (
    <span aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-xl bg-preto group-open:rounded-b-none sm:rounded-2xl">
      <span className="absolute inset-y-0 left-0 w-[calc(var(--divisa)+4rem)]" style={{ background: casa.cor }}>
        {casa.foto && <Image key={casa.foto} src={casa.foto} alt="" fill sizes="45rem" className="object-cover opacity-55 mix-blend-luminosity" />}
        <span className="absolute inset-0" style={{ background: `linear-gradient(90deg, transparent 40%, ${casa.cor} 78%)` }} />
        <span className="absolute inset-0 bg-linear-to-r from-preto from-18% via-preto/60 via-55% to-transparent to-85%" />
      </span>
      <span className="absolute -inset-y-px left-(--divisa) w-[60rem] origin-center -skew-x-[22.8deg]" style={{ background: `linear-gradient(90deg, ${fora.cor}, color-mix(in srgb, ${fora.cor} 45%, #080808) 16rem)` }} />
      <span className="absolute inset-y-0 left-[calc(var(--divisa)-14rem)] right-0 bg-[repeating-linear-gradient(112.8deg,rgb(255_255_255/.06)_0_2px,transparent_2px_13px)]" />
      <span className="absolute left-(--divisa) top-0 aspect-[1200/260] h-full -translate-x-1/2 transition-transform duration-700 ease-suave group-hover:scale-110">
        <Image src="/imagens/clarao.webp" alt="" fill unoptimized className="mix-blend-screen" />
      </span>
    </span>
  );
}

/** Foto real recortada do fundo. A cabeça passa um pouco do cartão. */
function Jogador({ time, lado }: { time: Time; lado: "casa" | "fora" }) {
  const lugar = lado === "casa" ? "left-0" : "right-0 sm:right-1 lg:right-2";
  if (!time.jogador) {
    return (
      <span className={`absolute inset-y-0 grid w-1/2 place-items-center ${lugar}`}>
        <Escudo time={time} className="size-14 opacity-90 sm:size-20 lg:size-24" />
      </span>
    );
  }
  return (
    <span className={`pointer-events-none absolute -bottom-3 -top-7 w-[64%] sm:w-[56%] origin-bottom transition-transform duration-500 ease-suave group-hover:scale-105 sm:-top-8 lg:-top-9 ${lugar}`}>
      <Image
        key={time.jogador.foto}
        src={`/imagens/recortes/${time.jogador.foto}`}
        alt={`${time.jogador.nome ?? "Jogador"}, do ${time.nome}`}
        fill
        sizes="14rem"
        className="object-contain object-bottom drop-shadow-[0_2px_5px_rgb(0_0_0/.45)]"
      />
    </span>
  );
}

function Detalhes({ jogo }: { jogo: Jogo }) {
  const links = linksDe(jogo);
  const nomes = [jogo.casa.jogador?.nome, jogo.fora.jogador?.nome].filter(Boolean).join(" e ");
  return (
    <div className="grid items-end gap-x-12 gap-y-4 px-4 py-5 sm:grid-cols-[auto_1fr] sm:px-6">
      <div className="text-[0.9375rem]">
        {jogo.destaque && <p className="mb-2 max-w-[60ch] text-base">{jogo.destaque}</p>}
        {jogo.local && <p>{jogo.local}</p>}
        {jogo.rodada && <p className="text-cinza">Rodada {jogo.rodada}</p>}
        {nomes && <p className="text-cinza">Nas fotos: {nomes}</p>}
      </div>
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 text-sm sm:justify-end">
          {links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center underline decoration-branco/40 underline-offset-4 hover:decoration-branco">
                {l.nome}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
