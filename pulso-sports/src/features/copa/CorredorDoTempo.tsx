"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FOTOS } from "@/config/fotos";
import { Bandeira } from "./Bandeira";
import { tacaDe, type Copa, type Edicao } from "./historia";

type Parada = { ano: number; foto?: string; campea?: string };

/** Museu em 3D: a câmera anda de Copa em Copa, com uma foto em cada parede. */
export function CorredorDoTempo({ copa }: { copa: Copa }) {
  const { edicoes } = copa;
  const paradas: Parada[] = edicoes.map((e) => ({ ano: e.ano, foto: e.foto && `/imagens/historia/${e.foto.arquivo}.webp`, campea: e.podio[0] }));
  // Na feminina, a última parada é a Copa que ainda vai acontecer.
  if (copa.feminina) paradas.push({ ano: 2027, foto: "/imagens/competicoes/copa.webp" });
  const [parada, setParada] = useState(edicoes.length - 1);
  const arrasto = useRef<number | null>(null);
  const cena = useRef<HTMLDivElement>(null);
  const edicao = edicoes[parada] as Edicao | undefined;
  const lista = useRef<HTMLDivElement>(null);
  const ir = (i: number) => setParada(Math.max(0, Math.min(paradas.length - 1, i)));

  // A fila de anos acompanha a parada, sem mexer na rolagem da página.
  useEffect(() => {
    const fila = lista.current;
    const botao = fila?.children[parada] as HTMLElement | undefined;
    if (fila && botao) fila.scrollTo({ left: botao.offsetLeft - fila.offsetLeft - (fila.clientWidth - botao.clientWidth) / 2, behavior: "smooth" });
  }, [parada]);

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
          {paradas.map((p, i) => {
            // Longe demais não aparece; atrás da câmera já passou.
            const estado = i < parada ? "passou" : i === parada ? "aqui" : i > parada + 4 ? "longe" : "adiante";
            return (
              <div key={p.ano} data-estado={estado} className="estacao" style={{ "--i": i, "--s": i % 2 ? 1 : -1 } as React.CSSProperties}>
                <span className="portico" />
                <div className="quadro">
                  <Parede copa={copa} parada={p} perto={Math.abs(i - parada) < 3} />
                  <div className="quadro-reflexo">
                    <Parede copa={copa} parada={p} reflexo />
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
              disabled={para < 0 || para >= paradas.length}
              onClick={() => ir(para)}
              className="pointer-events-auto grid size-12 place-items-center bg-preto/80 transition-colors hover:bg-amarelo hover:text-preto disabled:invisible sm:size-14"
            >
              <Icone aria-hidden />
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 border-y border-branco/15 bg-preto-2">
        <div ref={lista} role="group" aria-label="Escolher a Copa" className="conteiner rolagem-x flex">
          {paradas.map((p, i) => (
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
        {edicao ? <Ficha key={edicao.ano} e={edicao} copa={copa} /> : <Proxima />}
      </div>
    </div>
  );
}

/** A foto do time campeão ou, quando não há uma livre, a bandeira e a taça. */
function Parede({ copa, parada, perto, reflexo }: { copa: Copa; parada: Parada; perto?: boolean; reflexo?: boolean }) {
  if (parada.foto) {
    const carregar = perto ? "eager" : "lazy";
    // A foto aparece inteira, sem cortar cabeça nem taça; as sobras são a própria foto, desfocada.
    return (
      <span className="absolute inset-0 overflow-hidden bg-preto">
        <Image src={parada.foto} alt="" fill draggable={false} loading={carregar} sizes="20rem" className="scale-110 object-cover opacity-45 blur-md" />
        <Image src={parada.foto} alt="" fill draggable={false} loading={carregar} sizes={reflexo ? "20rem" : "(min-width: 1024px) 46rem, 82vw"} className="object-contain" />
      </span>
    );
  }
  const taca = tacaDe(copa, parada.ano);
  return (
    <span className="absolute inset-0 overflow-hidden bg-grafite">
      <Bandeira codigos={[parada.campea!]} className="absolute! inset-0 size-full opacity-75 ring-0!" />
      <span className="absolute inset-0 bg-radial from-preto/10 to-preto/80" />
      <Image src={taca.src} alt="" width={taca.largura} height={taca.altura} draggable={false} className="absolute inset-0 m-auto h-[84%] w-auto drop-shadow-[0_1rem_1.5rem_rgb(0_0_0/0.7)]" />
    </span>
  );
}

function Ficha({ e, copa }: { e: Edicao; copa: Copa }) {
  const [campea, vice] = e.podio;
  const nomes = copa.selecoes;
  const credito = e.foto && FOTOS[e.foto.credito];
  return (
    <div className="ficha-da-copa grid gap-x-14 gap-y-9 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h3 className="font-interface font-bold">
          <span className="text-amarelo">{e.sede}, {e.ano}.</span> <span className="font-normal text-cinza">{e.datas}</span>
        </h3>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 sm:gap-x-6">
          <Lado codigo={campea} nome={nomes[campea]} titulo="Campeã" />
          <span className="text-center">
            <span className="numeros inclinado block whitespace-nowrap font-impacto text-[clamp(2.75rem,7vw,5.5rem)] leading-none text-amarelo">{e.placar}</span>
            {e.decisao && <span className="mt-2 block text-sm font-bold">{e.decisao}</span>}
          </span>
          <Lado codigo={vice} nome={nomes[vice]} titulo="Vice" />
        </div>
        <p className="mt-4 text-center text-sm text-cinza">{e.gols}</p>
        <p className="mt-6 max-w-[62ch] text-lg text-branco/90">{e.texto}</p>
        {credito && (
          <p className="mt-4 text-sm text-cinza">
            Foto: {e.foto!.legenda}. <a href={credito.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-amarelo">{credito.autor}, {credito.licenca}</a>
          </p>
        )}
      </div>
      <dl className="grid content-start">
        {[
          ["Brasil", e.brasil],
          [copa.feminina ? "Artilheira" : "Artilheiro", e.artilheira],
          ["Craque da Copa", e.craque],
          ["Final", `${e.estadio}, com ${e.publico} pessoas`],
          ["3º e 4º", `${nomes[e.podio[2]]} e ${nomes[e.podio[3]]}`],
          ["Seleções", String(e.selecoes)],
          ["Taça", copa.tacaAntiga ? tacaDe(copa, e.ano).nome : ""],
        ].filter(([, valor]) => valor).map(([nome, valor]) => (
          <div key={nome} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 border-b border-branco/15 py-3 first:border-t">
            <dt className="text-sm leading-6 text-cinza">{nome}</dt>
            <dd className="font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Lado({ codigo, nome, titulo }: { codigo: string; nome: string; titulo: string }) {
  return (
    <span className="flex flex-col items-center gap-2 text-center">
      <Bandeira codigos={[codigo]} className="h-10 w-15 sm:h-14 sm:w-21" />
      <span className="manchete text-lg leading-none sm:text-2xl">{nome}</span>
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
