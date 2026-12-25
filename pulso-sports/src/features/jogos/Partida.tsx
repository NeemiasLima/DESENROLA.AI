import Image from "next/image";
import { relogioEmBrasilia } from "@/lib/tempo";
import { Escudo } from "./Escudo";
import { situacaoDe } from "./regras";
import type { Jogo, Situacao, Time } from "./tipos";

const COR_DA_LIGA: Record<string, string> = {
  "Premier League": "#8b5cf6",
  LaLiga: "#ef4444",
  NBA: "#3b82f6",
  Copinha: "#22c55e",
};

const ROTULO: Record<Situacao, string> = {
  agendado: "Agendado",
  "em andamento": "Em andamento",
  encerrado: "Encerrado",
};

/** Um jogo: horário, liga, escudos, clarão e a foto dos dois jogadores. */
export function Partida({ jogo, agora }: { jogo: Jogo; agora: number | null }) {
  const { casa, fora } = jogo;
  const situacao = agora === null ? "agendado" : situacaoDe(jogo, agora);

  return (
    <li>
      <details className="group overflow-hidden rounded-xl bg-preto text-branco sm:rounded-2xl">
        <summary className="relative isolate grid cursor-pointer list-none grid-cols-[1fr_7.5rem] items-center gap-x-3 p-3 pl-4 focus-visible:-outline-offset-4 focus-visible:outline-amarelo! sm:grid-cols-[1fr_9.5rem] sm:pl-6 lg:min-h-[7.75rem] lg:grid-cols-[5.5rem_10.5rem_1fr_7rem_13rem] lg:gap-x-4 lg:py-2.5 lg:pr-3 [&::-webkit-details-marker]:hidden">
          <Fundo jogo={jogo} />

          <span className="flex items-center gap-3 max-lg:col-start-1 lg:contents">
            <span className="numeros font-interface text-xl font-extrabold tracking-tight lg:text-[1.7rem]">
              {jogo.placar ? "Fim" : relogioEmBrasilia(jogo.inicio)}
            </span>
            <span className="flex items-center gap-2 whitespace-nowrap font-interface text-[0.6875rem] font-bold uppercase tracking-wide lg:text-[0.8125rem]">
              <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: COR_DA_LIGA[jogo.competicao] ?? "#a0a0a0" }} />
              {jogo.competicao}
            </span>
          </span>

          <span className="min-w-0 max-lg:col-start-1 max-lg:mt-2.5">
            <span className="flex flex-col gap-1.5 font-interface text-[1.0625rem] font-extrabold leading-tight tracking-tight sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:text-xl lg:text-[1.65rem]">
              <span className="flex items-center gap-2.5 sm:gap-3">
                <Escudo time={casa} className="size-7 sm:size-9 lg:size-12" />
                {casa.nome}
              </span>
              {jogo.placar ? (
                <span className="numeros inclinado w-fit bg-branco px-3 font-impacto text-2xl leading-[1.35] text-preto max-sm:hidden lg:text-3xl">
                  {jogo.placar.join(" - ")}
                </span>
              ) : (
                <span aria-hidden className="font-normal text-branco/60 max-sm:hidden">x</span>
              )}
              <span className="flex items-center gap-2.5 sm:flex-row-reverse sm:gap-3">
                <Escudo time={fora} className="size-7 sm:size-9 lg:size-12" />
                {fora.nome}
              </span>
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] text-branco/85 sm:text-sm">
              {jogo.placar ? (jogo.rodada ? `Rodada ${jogo.rodada}` : "Encerrado") : (jogo.transmissao ?? "Canal não divulgado")}
              {jogo.selo && (
                <span className="rounded bg-amarelo px-2 py-0.5 font-interface text-[0.6875rem] font-extrabold uppercase text-preto">{jogo.selo}</span>
              )}
            </span>
          </span>

          <span
            className={`font-interface text-xs font-bold uppercase tracking-wide max-lg:hidden lg:text-right ${situacao === "em andamento" ? "text-amarelo" : "text-branco/85"}`}
          >
            {ROTULO[situacao]}
          </span>

          <Miniatura jogo={jogo} situacao={situacao} />
        </summary>
        <Detalhes jogo={jogo} />
      </details>
    </li>
  );
}

/** Estádios tingidos com a cor de cada lado e o clarão na divisa. */
function Fundo({ jogo }: { jogo: Jogo }) {
  const { casa, fora, fotoCasa, fotoFora } = jogo;
  const foto = "object-cover opacity-60 mix-blend-luminosity";
  return (
    <span aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-preto">
      <span className="absolute inset-y-0 left-0 w-[78%] lg:w-[66%]" style={{ background: casa.cor }}>
        {fotoCasa && <Image key={fotoCasa} src={fotoCasa} alt="" fill sizes="45rem" className={foto} />}
        <span className="absolute inset-0 bg-linear-to-r from-preto from-18% via-preto/55 via-50% to-transparent to-78%" />
      </span>
      <span className="absolute inset-y-0 left-[57%] right-0 origin-center lg:left-[60%] -skew-x-[22.8deg] overflow-hidden" style={{ background: fora.cor }}>
        <span className="absolute -inset-x-16 inset-y-0 skew-x-[22.8deg]">
          {fotoFora && <Image key={fotoFora} src={fotoFora} alt="" fill sizes="45rem" className={foto} />}
          <span className="absolute inset-0 bg-linear-to-r from-transparent from-18% to-preto to-72%" />
        </span>
      </span>
      <span className="absolute left-[57%] top-0 lg:left-[60%] aspect-[1200/260] h-full -translate-x-1/2 transition-transform duration-700 ease-suave group-hover:scale-110">
        <Image src="/imagens/clarao.webp" alt="" fill unoptimized className="mix-blend-screen" />
      </span>
    </span>
  );
}

/** No lugar da miniatura de vídeo: um jogador de cada time. */
function Miniatura({ jogo, situacao }: { jogo: Jogo; situacao: Situacao }) {
  return (
    <span className="relative col-start-2 row-start-1 row-end-3 block h-[6.75rem] overflow-hidden rounded-lg bg-preto ring-1 ring-branco/20 sm:h-[7rem] lg:col-start-5 lg:row-end-2 lg:h-[6.5rem] lg:rounded-xl">
      <Retrato time={jogo.casa} lado="casa" />
      <Retrato time={jogo.fora} lado="fora" />
      <span aria-hidden className="absolute -inset-y-2 left-1/2 w-[3px] -translate-x-1/2 rotate-[10deg] bg-branco" />
      {jogo.placar && (
        <span className="numeros absolute inset-x-0 bottom-1.5 mx-auto w-fit rounded bg-preto px-2.5 font-impacto text-xl leading-[1.4] sm:hidden">
          {jogo.placar.join(" - ")}
        </span>
      )}
      {situacao === "em andamento" && (
        <span className="absolute left-1.5 top-1.5 rounded bg-amarelo px-1.5 py-0.5 font-interface text-[0.625rem] font-extrabold text-preto lg:hidden">
          EM ANDAMENTO
        </span>
      )}
    </span>
  );
}

function Retrato({ time, lado }: { time: Time; lado: "casa" | "fora" }) {
  const recorte = lado === "casa" ? "polygon(0 0, 100% 0, 78% 100%, 0 100%)" : "polygon(22% 0, 100% 0, 100% 100%, 0 100%)";
  return (
    <span
      className={`absolute inset-y-0 w-[56.5%] ${lado === "casa" ? "left-0" : "right-0"}`}
      style={{ clipPath: recorte, background: `linear-gradient(160deg, ${time.cor}, #080808 140%)` }}
    >
      {time.jogador ? (
        <Image
          key={time.jogador.foto}
          src={`/imagens/jogadores/${time.jogador.foto}`}
          alt={`${time.jogador.nome}, do ${time.nome}`}
          fill
          unoptimized
          className="object-cover object-top"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center">
          <Escudo time={time} className="size-14" />
        </span>
      )}
    </span>
  );
}

function Detalhes({ jogo }: { jogo: Jogo }) {
  const nomes = [jogo.casa.jogador?.nome, jogo.fora.jogador?.nome].filter(Boolean).join(" e ");
  return (
    <div className="grid items-end gap-x-12 gap-y-4 px-4 py-5 sm:grid-cols-[auto_1fr] sm:px-6">
      <div className="text-[0.9375rem]">
        {jogo.destaque && <p className="mb-2 max-w-[60ch] text-base">{jogo.destaque}</p>}
        {jogo.local && <p>{jogo.local}</p>}
        {jogo.rodada && <p className="text-cinza">Rodada {jogo.rodada}</p>}
        {nomes && <p className="text-cinza">Nas fotos: {nomes}</p>}
      </div>
      {jogo.links.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 text-sm sm:justify-end">
          {jogo.links.map((l) => (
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
