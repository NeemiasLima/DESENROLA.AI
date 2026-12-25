"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { Bandeira } from "./Bandeira";
import { GRUPOS, JOGOS_DE_GRUPO, SEDES, SELECOES } from "./dados";
import { quando } from "./data";
import type { Palpite } from "./tipos";

const ANGULO = 360 / GRUPOS.length;

/** Os oito grupos em volta de um campo. Arraste para girar, toque para marcar. */
export function GruposEm3D({ palpite, aoMarcar }: { palpite: Palpite; aoMarcar: (letra: string, selecao: string) => void }) {
  // Conta passos sem voltar a zero, para o giro ser sempre pelo lado mais curto.
  const [passo, setPasso] = useState(0);
  const cena = useRef<HTMLDivElement>(null);
  const arrasto = useRef<{ x: number; dx: number; moveu: boolean } | null>(null);
  const ativo = ((passo % GRUPOS.length) + GRUPOS.length) % GRUPOS.length;
  const grupo = GRUPOS[ativo];

  const irPara = (i: number) => {
    let d = i - ativo;
    if (d > GRUPOS.length / 2) d -= GRUPOS.length;
    if (d < -GRUPOS.length / 2) d += GRUPOS.length;
    setPasso(passo + d);
  };

  const girar = (graus: number) => cena.current?.style.setProperty("--arrasto", `${graus}deg`);

  function soltar(e: React.PointerEvent<HTMLDivElement>) {
    const a = arrasto.current;
    arrasto.current = null;
    cena.current?.removeAttribute("data-arrastando");
    girar(0);
    if (!a) return;
    if (a.moveu) {
      const passos = Math.round(-a.dx / 130);
      setPasso(passo + (passos || (Math.abs(a.dx) > 40 ? -Math.sign(a.dx) : 0)));
      return;
    }
    if ((e.target as HTMLElement).closest("button")) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const lugar = (e.clientX - left) / width;
    if (lugar < 0.3) setPasso(passo - 1);
    if (lugar > 0.7) setPasso(passo + 1);
  }

  const jogos = JOGOS_DE_GRUPO.filter((j) => grupo.selecoes.some((s) => s.id === j.casa));

  return (
    <div>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2" role="group" aria-label="Escolher o grupo">
        {GRUPOS.map((g, i) => (
          <button
            key={g.letra}
            type="button"
            aria-pressed={i === ativo}
            aria-label={`Grupo ${g.letra}${palpite.grupos[g.letra]?.length === 2 ? ", preenchido" : ""}`}
            onClick={() => irPara(i)}
            className="relative grid h-11 min-w-0 flex-1 place-items-center bg-grafite font-impacto text-xl transition-colors hover:bg-branco/20 aria-pressed:bg-amarelo aria-pressed:text-preto sm:max-w-14"
          >
            {g.letra}
            {palpite.grupos[g.letra]?.length === 2 && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-current" />}
          </button>
        ))}
      </div>

      <div
        ref={cena}
        className="cena-grupos relative mt-2 cursor-grab touch-pan-y select-none overflow-hidden data-[arrastando]:cursor-grabbing"
        style={{ "--passo": passo } as React.CSSProperties}
        onPointerDown={(e) => {
          if (e.button === 0) arrasto.current = { x: e.clientX, dx: 0, moveu: false };
        }}
        onPointerMove={(e) => {
          const a = arrasto.current;
          if (!a) return;
          a.dx = e.clientX - a.x;
          if (!a.moveu && Math.abs(a.dx) < 8) return;
          if (!a.moveu) {
            a.moveu = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.setAttribute("data-arrastando", "");
          }
          girar(a.dx / 3);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        <div className="roda">
          <Campo />
          {GRUPOS.map((g, i) => (
            <div key={g.letra} inert={i !== ativo} className="face" style={{ transform: `rotateY(${i * ANGULO}deg) translateZ(var(--raio))` }}>
              <div className="frente flex flex-col border border-branco/20 bg-preto-2">
                <h3 className="flex items-end justify-between bg-amarelo px-4 pb-1 pt-2 text-preto">
                  <span className="font-interface text-sm font-extrabold uppercase">Grupo</span>
                  <span className="inclinado font-impacto text-6xl leading-[0.95]">{g.letra}</span>
                </h3>
                <ul className="flex flex-1 flex-col">
                  {g.selecoes.map((s) => {
                    const lugar = (palpite.grupos[g.letra] ?? []).indexOf(s.id) + 1;
                    return (
                      <li key={s.id} className="flex flex-1 border-b border-branco/12 last:border-0">
                        <button
                          type="button"
                          aria-pressed={lugar > 0}
                          onClick={() => aoMarcar(g.letra, s.id)}
                          className="flex w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-grafite focus-visible:-outline-offset-2 aria-pressed:bg-branco aria-pressed:text-preto"
                        >
                          <Bandeira codigos={s.bandeiras} className="h-7 w-10" />
                          <span className={`manchete flex-1 leading-none ${s.nome.length > 15 ? "text-lg" : "text-2xl"}`}>{s.nome}</span>
                          {lugar > 0 && <span className="font-impacto text-2xl">{lugar}º</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div aria-hidden className="verso grid place-items-center border border-branco/20 bg-grafite">
                <span className="inclinado font-impacto text-[9rem] leading-none text-branco/12">{g.letra}</span>
              </div>
            </div>
          ))}
        </div>
        <button type="button" aria-label="Grupo anterior" onClick={() => setPasso(passo - 1)} className="absolute left-0 top-[42%] z-10 grid max-sm:hidden size-12 place-items-center bg-preto/80 transition-colors hover:bg-amarelo hover:text-preto">
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" aria-label="Próximo grupo" onClick={() => setPasso(passo + 1)} className="absolute right-0 top-[42%] z-10 grid max-sm:hidden size-12 place-items-center bg-preto/80 transition-colors hover:bg-amarelo hover:text-preto">
          <ChevronRight aria-hidden />
        </button>
      </div>

      <div aria-live="polite">
        <h3 className="inclinado mt-4 font-impacto text-2xl uppercase">Jogos do Grupo {grupo.letra}</h3>
        <div className="mt-3 grid gap-x-8 gap-y-6 md:grid-cols-3">
          {[0, 1, 2].map((rodada) => (
            <div key={rodada}>
              <h4 className="border-b-2 border-amarelo pb-1.5 text-sm font-bold">{rodada + 1}ª rodada</h4>
              <ul>
                {jogos.slice(rodada * 2, rodada * 2 + 2).map((j) => (
                  <li key={j.numero} className="border-b border-branco/12 py-3">
                    {[j.casa, j.fora].map((id) => (
                      <span key={id} className="flex items-center gap-2.5 py-0.5 font-bold">
                        <Bandeira codigos={SELECOES[id].bandeiras} className="h-4 w-6" />
                        {SELECOES[id].nome}
                      </span>
                    ))}
                    <span className="mt-1 block text-sm text-cinza">
                      {quando(j.inicio)}, {SEDES[j.sede].estadio}, {SEDES[j.sede].cidade}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Campo no chão da cena, com as linhas de verdade. */
function Campo() {
  return (
    <svg aria-hidden viewBox="0 0 1050 680" className="campo" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="4">
      <rect width="1050" height="680" fill="#0d3b22" stroke="none" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={i * 210} width="105" height="680" fill="#114a2b" stroke="none" />
      ))}
      <rect x="20" y="20" width="1010" height="640" />
      <path d="M525 20V660M20 138.5H185V541.5H20M20 248.5H75V431.5H20M1030 138.5H865V541.5H1030M1030 248.5H975V431.5H1030M185 267A91.5 91.5 0 0 1 185 413M865 267A91.5 91.5 0 0 0 865 413" />
      <circle cx="525" cy="340" r="91.5" />
    </svg>
  );
}
