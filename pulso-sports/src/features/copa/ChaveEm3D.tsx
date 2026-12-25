"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { Bandeira } from "./Bandeira";
import { SEDES, SELECOES } from "./dados";
import { quando } from "./data";
import { FASES, jogo, naVaga, nomeDaVaga, vencedorDe } from "./regras";
import { Taca } from "./Taca";
import type { Palpite } from "./tipos";

type Props = { palpite: Palpite; aoVencer: (numero: number, selecao: string) => void };

const limitar = (n: number, max: number) => Math.max(-max, Math.min(max, n));

/** Mata-mata: duas alas em volta da final. No celular, uma fase por vez. */
export function ChaveEm3D({ palpite, aoVencer }: Props) {
  const palco = useRef<HTMLDivElement>(null);
  const arrasto = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const giro = useRef({ rx: 0, ry: 0 });
  const [fase, setFase] = useState(0);
  const campeao = vencedorDe(64, palpite);

  const girar = (rx: number, ry: number) => {
    giro.current = { rx: limitar(rx, 9), ry: limitar(ry, 32) };
    const estilo = palco.current?.style;
    estilo?.setProperty("--rxn", String(giro.current.rx));
    estilo?.setProperty("--ryn", String(giro.current.ry));
  };
  const soltar = () => {
    arrasto.current = null;
    palco.current?.removeAttribute("data-arrastando");
  };
  const ficha = (numero: number) => <Ficha key={numero} numero={numero} palpite={palpite} aoVencer={aoVencer} />;

  return (
    <>
      <div
        className="cena-chave relative cursor-grab select-none max-xl:hidden"
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
          arrasto.current = { x: e.clientX, y: e.clientY, ...giro.current };
          e.currentTarget.setPointerCapture(e.pointerId);
          palco.current?.setAttribute("data-arrastando", "");
        }}
        onPointerMove={(e) => {
          const a = arrasto.current;
          if (a) girar(a.rx - (e.clientY - a.y) / 8, a.ry + (e.clientX - a.x) / 8);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        <div ref={palco} className="palco-chave">
          <div className="ala ala-esquerda">
            {[49, 50, 53, 54].map(ficha)}
            {[57, 58].map(ficha)}
            {ficha(61)}
          </div>
          <Centro palpite={palpite} campeao={campeao}>
            {ficha(64)}
            <p className="rotulo mt-4 text-center text-sm">Disputa do 3º lugar</p>
            {ficha(63)}
          </Centro>
          <div className="ala ala-direita">
            {[51, 52, 55, 56].map(ficha)}
            {[59, 60].map(ficha)}
            {ficha(62)}
          </div>
        </div>
        <button type="button" onClick={() => girar(0, 0)} className="absolute bottom-0 right-0 flex min-h-11 items-center gap-2 px-3 text-sm text-cinza transition-colors hover:text-branco">
          <RotateCcw size={16} aria-hidden /> Voltar ao centro
        </button>
      </div>

      <div className="xl:hidden">
        <div role="group" aria-label="Escolher a fase" className="grid grid-cols-4 gap-1">
          {FASES.map((f, i) => (
            <button
              key={f.nome}
              type="button"
              aria-pressed={i === fase}
              onClick={() => setFase(i)}
              className="min-h-11 bg-grafite px-1 font-interface text-[0.8125rem] font-bold aria-pressed:bg-amarelo aria-pressed:text-preto"
            >
              {f.nome}
            </button>
          ))}
        </div>
        <div className="mt-4 [perspective:900px]">
          <div key={fase} className="entra-cubo grid gap-3 sm:grid-cols-2">
            {fase === 3 ? (
              <Centro palpite={palpite} campeao={campeao}>
                {ficha(64)}
                <p className="rotulo mt-4 text-center text-sm">Disputa do 3º lugar</p>
                {ficha(63)}
              </Centro>
            ) : (
              FASES[fase].jogos.map(ficha)
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Centro({ campeao, children }: { palpite: Palpite; campeao?: string; children: React.ReactNode }) {
  const selecao = campeao ? SELECOES[campeao] : undefined;
  return (
    <div className="centro sm:max-xl:col-span-2 sm:max-xl:mx-auto sm:max-xl:w-80">
      <Taca comemorando={Boolean(campeao)} />
      <div aria-live="polite" className="mb-3 flex min-h-16 flex-col items-center justify-center text-center">
        {selecao ? (
          <>
            <span className="text-sm text-cinza">Campeã no seu palpite</span>
            <span className="flex items-center gap-2.5">
              <Bandeira codigos={selecao.bandeiras} className="h-6 w-9" />
              <span className="inclinado font-impacto text-2xl uppercase leading-tight text-amarelo">{selecao.nome}</span>
            </span>
          </>
        ) : (
          <span className="inclinado font-impacto text-2xl uppercase">Final</span>
        )}
      </div>
      {children}
    </div>
  );
}

/** Um jogo: toque em uma seleção para ela avançar. */
function Ficha({ numero, palpite, aoVencer }: Props & { numero: number }) {
  const j = jogo(numero);
  const vencedor = vencedorDe(numero, palpite);
  const times = j.vagas.map((v) => naVaga(v, palpite));
  const completo = times.every(Boolean);
  return (
    <div className="ficha" data-final={numero === 64 ? "" : undefined}>
      <div className="placa">
        <p className="px-2.5 py-1.5 text-xs leading-tight text-cinza">
          <span className="flex justify-between gap-2 whitespace-nowrap">
            <span className="font-bold text-branco">Jogo {numero}</span>
            {quando(j.inicio)}
          </span>
          <span className="mt-0.5 block">{SEDES[j.sede].cidade}</span>
        </p>
        {j.vagas.map((vaga, i) => {
          const id = times[i];
          const selecao = id ? SELECOES[id] : undefined;
          return (
            <button
              key={vaga}
              type="button"
              disabled={!completo}
              aria-pressed={completo ? vencedor === id : undefined}
              aria-label={selecao && completo ? `${selecao.nome} vence o jogo ${numero}` : undefined}
              onClick={() => id && aoVencer(numero, id)}
              className={`flex h-9 w-full items-center gap-2 border-t border-branco/12 px-2.5 text-left transition-colors enabled:hover:bg-branco/15 focus-visible:-outline-offset-2 aria-pressed:bg-amarelo aria-pressed:text-preto max-xl:h-12 ${
                vencedor && vencedor !== id ? "text-cinza" : ""
              }`}
            >
              {selecao ? (
                <>
                  <Bandeira codigos={selecao.bandeiras} className="h-4 w-6" />
                  <span className={`manchete truncate max-xl:text-xl ${selecao.nome.length > 15 ? "text-[0.875rem]" : "text-[1.0625rem]"}`}>{selecao.nome}</span>
                </>
              ) : (
                <span className="whitespace-nowrap text-sm text-cinza">{nomeDaVaga(vaga)}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
