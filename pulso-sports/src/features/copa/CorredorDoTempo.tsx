"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { FOTOS } from "@/config/fotos";
import { Bandeira } from "./Bandeira";
import { EDICOES, SELECAO, type Edicao } from "./historia";

/** A última parada é a Copa que ainda vai acontecer. */
const PARADAS = [...EDICOES.map((e) => ({ ano: e.ano, foto: `/imagens/historia/${e.ano}.webp` })), { ano: 2027, foto: "/imagens/competicoes/copa.webp" }];

/** Museu em 3D: a câmera anda de Copa em Copa, com uma foto em cada parede. */
export function CorredorDoTempo() {
  const [parada, setParada] = useState(EDICOES.length - 1);
  const arrasto = useRef<number | null>(null);
  const cena = useRef<HTMLDivElement>(null);
  const edicao = EDICOES[parada] as Edicao | undefined;
  const ir = (i: number) => setParada(Math.max(0, Math.min(PARADAS.length - 1, i)));

  function soltar(e: React.PointerEvent) {
    if (arrasto.current === null) return;
    const dx = e.clientX - arrasto.current;
    arrasto.current = null;
    if (Math.abs(dx) > 40) ir(parada - Math.sign(dx));
  }

  return (
    <div>
      <div
        ref={cena}
        className="corredor mt-6 touch-pan-y select-none"
        style={{ "--a": parada, "--lado": parada % 2 ? 1 : -1 } as React.CSSProperties}
        onPointerDown={(e) => {
          if (e.button === 0 && !(e.target as HTMLElement).closest("button")) arrasto.current = e.clientX;
        }}
        onPointerMove={(e) => {
          const { left, width } = e.currentTarget.getBoundingClientRect();
          cena.current?.style.setProperty("--olhar", String((e.clientX - left) / width - 0.5));
        }}
        onPointerUp={soltar}
        onPointerCancel={() => (arrasto.current = null)}
      >
        <div aria-hidden className="corredor-mundo">
          <div className="corredor-chao" />
          {PARADAS.map((p, i) => {
            // Longe demais não aparece; atrás da câmera já passou.
            const estado = i < parada ? "passou" : i === parada ? "aqui" : i > parada + 4 ? "longe" : "adiante";
            return (
              <div key={p.ano} data-estado={estado} className="estacao" style={{ "--i": i, "--s": i % 2 ? 1 : -1 } as React.CSSProperties}>
                <span className="portico" />
                <div className="quadro">
                  <Image src={p.foto} alt="" fill draggable={false} loading={Math.abs(i - parada) < 3 ? "eager" : "lazy"} sizes="(min-width: 1024px) 46rem, 82vw" className="object-cover" />
                  <div className="quadro-reflexo">
                    <Image src={p.foto} alt="" fill draggable={false} sizes="20rem" className="object-cover" />
                  </div>
                </div>
                <span className="ano-no-chao numeros font-impacto">{p.ano}</span>
              </div>
            );
          })}
        </div>
        <span aria-hidden className="corredor-nevoa" />
        <div className="conteiner pointer-events-none absolute inset-x-0 top-[36%] z-10 flex justify-between">
          {[
            { nome: "Copa anterior", Icone: ChevronLeft, para: parada - 1 },
            { nome: "Próxima Copa", Icone: ChevronRight, para: parada + 1 },
          ].map(({ nome, Icone, para }) => (
            <button
              key={nome}
              type="button"
              aria-label={nome}
              disabled={para < 0 || para >= PARADAS.length}
              onClick={() => ir(para)}
              className="pointer-events-auto grid size-12 place-items-center bg-preto/80 transition-colors hover:bg-amarelo hover:text-preto disabled:invisible sm:size-14"
            >
              <Icone aria-hidden />
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 border-y border-branco/15 bg-preto-2">
        <div role="group" aria-label="Escolher a Copa" className="conteiner rolagem-x flex">
          {PARADAS.map((p, i) => (
            <button
              key={p.ano}
              type="button"
              aria-pressed={i === parada}
              onClick={() => ir(i)}
              className="numeros min-h-14 min-w-20 flex-1 font-impacto text-xl text-branco/75 transition-colors hover:text-branco focus-visible:-outline-offset-4 aria-pressed:bg-amarelo aria-pressed:text-preto sm:text-2xl"
            >
              {p.ano}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="conteiner py-10 lg:min-h-[25rem] lg:py-12">
        {edicao ? <Ficha key={edicao.ano} e={edicao} /> : <Proxima />}
      </div>
    </div>
  );
}

function Ficha({ e }: { e: Edicao }) {
  const [campea, vice] = e.podio;
  const foto = FOTOS[e.foto];
  return (
    <div className="ficha-da-copa grid gap-x-14 gap-y-9 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h3 className="font-interface font-bold">
          <span className="text-amarelo">{e.sede}, {e.ano}.</span> <span className="font-normal text-cinza">{e.datas}</span>
        </h3>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 sm:gap-x-6">
          <Lado codigo={campea} titulo="Campeã" />
          <span className="text-center">
            <span className="numeros inclinado block whitespace-nowrap font-impacto text-[clamp(2.75rem,7vw,5.5rem)] leading-none text-amarelo">{e.placar}</span>
            {e.decisao && <span className="mt-2 block text-sm font-bold">{e.decisao}</span>}
          </span>
          <Lado codigo={vice} titulo="Vice" />
        </div>
        <p className="mt-4 text-center text-sm text-cinza">{e.gols}</p>
        <p className="mt-6 max-w-[62ch] text-lg text-branco/90">{e.texto}</p>
        <p className="mt-4 text-sm text-cinza">
          Foto: {e.legenda}. <a href={foto.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-amarelo">{foto.autor}, {foto.licenca}</a>
        </p>
      </div>
      <dl className="grid content-start">
        {[
          ["Brasil", e.brasil],
          ["Artilheira", e.artilheira],
          ["Craque da Copa", e.craque],
          ["Final", `${e.estadio}, com ${e.publico} pessoas`],
          ["3º e 4º", `${SELECAO[e.podio[2]]} e ${SELECAO[e.podio[3]]}`],
          ["Seleções", String(e.selecoes)],
        ].map(([nome, valor]) => (
          <div key={nome} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 border-b border-branco/15 py-3 first:border-t">
            <dt className="text-sm leading-6 text-cinza">{nome}</dt>
            <dd className="font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Lado({ codigo, titulo }: { codigo: string; titulo: string }) {
  return (
    <span className="flex flex-col items-center gap-2 text-center">
      <Bandeira codigos={[codigo]} className="h-10 w-15 sm:h-14 sm:w-21" />
      <span className="manchete text-lg leading-none sm:text-2xl">{SELECAO[codigo]}</span>
      <span className="text-sm leading-none text-cinza">{titulo}</span>
    </span>
  );
}

function Proxima() {
  return (
    <div className="ficha-da-copa grid items-center gap-x-14 gap-y-7 lg:grid-cols-[auto_1fr]">
      <span className="w-fit bg-amarelo px-7 py-5">
        <Image src="/imagens/ligas/copa-feminina-2027.webp" alt="Emblema da Copa do Mundo Feminina Brasil 2027" width={161} height={360} sizes="8rem" className="h-48 w-auto" />
      </span>
      <div>
        <h3 className="inclinado font-impacto text-[clamp(2rem,4.6vw,4rem)] uppercase leading-[1.1]">
          A próxima é <span className="text-amarelo">no Brasil</span>
        </h3>
        <p className="mt-3 max-w-[60ch] text-lg text-branco/90">
          De 24 de junho a 25 de julho de 2027, com abertura e final no Maracanã. É a primeira na América do Sul, e o Brasil ainda busca o primeiro título.
        </p>
        <a href="#titulo-grupos" className="botao mt-6">Montar meu palpite</a>
      </div>
    </div>
  );
}
