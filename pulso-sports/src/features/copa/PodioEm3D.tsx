"use client";

import Image from "next/image";
import { useRef } from "react";
import { Bandeira } from "./Bandeira";
import type { Copa } from "./historia";

const LIMITE = 42;

/** Um bloco por campeã, mais alto a cada título, com as taças em cima. */
export function PodioEm3D({ copa }: { copa: Copa }) {
  const blocos = copa.campeas.map((codigo) => ({ codigo, titulos: copa.edicoes.filter((e) => e.podio[0] === codigo).map((e) => e.ano) }));
  const muitos = blocos.length > 5;
  const cena = useRef<HTMLDivElement>(null);
  const arrasto = useRef<{ x: number; giro: number } | null>(null);
  const giro = useRef(0);

  const soltar = () => {
    arrasto.current = null;
    cena.current?.removeAttribute("data-arrastando");
  };

  return (
    <div>
      <div
        ref={cena}
        aria-hidden
        className={`podio ${muitos ? "podio-largo" : ""} mt-4 cursor-grab touch-pan-y select-none data-[arrastando]:cursor-grabbing`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          arrasto.current = { x: e.clientX, giro: giro.current };
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.setAttribute("data-arrastando", "");
        }}
        onPointerMove={(e) => {
          const a = arrasto.current;
          if (!a) return;
          giro.current = Math.max(-LIMITE, Math.min(LIMITE, a.giro + (e.clientX - a.x) / 5));
          cena.current?.style.setProperty("--giro", `${giro.current}deg`);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        <div className="podio-balanco">
          <div className="podio-mundo">
            <span className="podio-piso" />
            {blocos.map(({ codigo, titulos }) => (
              <div key={codigo} className="bloco" style={{ "--t": titulos.length } as React.CSSProperties}>
                <div className="bloco-tacas">
                  {titulos.map((ano) => (
                    <Image key={ano} src={copa.taca.src} alt="" width={copa.taca.largura} height={copa.taca.altura} sizes="4rem" draggable={false} className="h-full w-auto" />
                  ))}
                </div>
                <span className="lado topo" />
                <span className="lado esquerda" />
                <span className="lado direita" />
                <span className="lado frente">
                  <Bandeira codigos={[codigo]} className="aspect-3/2 w-[62%]" />
                  <span className="numeros inclinado font-impacto text-[calc(var(--c)*0.62)] leading-none">{titulos.length}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ul className={`grid gap-x-8 sm:grid-cols-2 ${muitos ? "lg:grid-cols-4" : "lg:grid-cols-5"}`}>
        {[...blocos].sort((a, b) => b.titulos.length - a.titulos.length || a.titulos[0] - b.titulos[0]).map(({ codigo, titulos }) => (
          <li key={codigo} className="border-t-4 border-amarelo py-3.5">
            <span className="flex items-center gap-2.5">
              <Bandeira codigos={[codigo]} className="h-5 w-7.5" />
              <span className="manchete text-2xl leading-none">{copa.selecoes[codigo]}</span>
            </span>
            <span className="mt-1.5 block text-branco/85">
              {titulos.length === 1 ? "1 título" : `${titulos.length} títulos`}: {titulos.join(", ")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
