"use client";

import { useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { usePainel } from "@/components/layout/Painel";
import { LinhaPulso } from "@/components/marca/LinhaPulso";
import { site } from "@/config/site";
import type { Profissional } from "@/features/equipe/tipos";
import { NoArAgora } from "@/features/programacao/NoArAgora";
import type { Grade } from "@/features/programacao/tipos";

const MOLA = { stiffness: 60, damping: 20, mass: 0.6 };

export function Abertura({ equipe, grade }: { equipe: Profissional[]; grade: Grade }) {
  const { abrir } = usePainel();
  const ref = useRef<HTMLElement>(null);
  const semMovimento = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Três planos se movem em velocidades diferentes: estúdio, letras e equipe.
  const mouse = useSpring(0, MOLA);
  const xFundo = useTransform(mouse, (v) => v * 10);
  const xLetras = useTransform(mouse, (v) => v * -14);
  const xEquipe = useTransform(mouse, (v) => v * 18);
  const yLetras = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const escalaEquipe = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const escalaFundo = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);

  return (
    <section
      id="topo"
      ref={ref}
      onPointerMove={(e) => {
        if (semMovimento || e.pointerType !== "mouse") return;
        mouse.set(e.clientX / window.innerWidth - 0.5);
      }}
      className="relative isolate flex min-h-[max(100svh,40rem)] flex-col overflow-hidden bg-preto"
    >
      <m.div style={{ x: xFundo, scale: escalaFundo }} className="absolute inset-0 -z-10">
        <Image
          src="/imagens/equipe/estudio.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[50%_30%] opacity-80"
        />
      </m.div>

      {/* Palco: letras, linha e equipe ocupam o mesmo quadro. */}
      <div className="absolute inset-x-0 bottom-[19rem] top-[4.5rem] sm:bottom-[15rem] palco:bottom-0">
        <m.p
          aria-hidden
          style={{ x: xLetras, y: yLetras }}
          className="absolute inset-x-0 top-[6%] flex justify-center overflow-hidden whitespace-nowrap pb-[0.04em] font-impacto text-[min(43vw,44svh)] leading-[1.08] sm:top-[2%] palco:top-0 palco:text-[min(37vw,74svh)]"
        >
          {"PULSO".split("").map((letra, i) => (
            <span key={i} className="entra-letra" style={{ "--atraso": `${i * 0.06}s` } as React.CSSProperties}>
              {letra}
            </span>
          ))}
        </m.p>

        <LinhaPulso
          espessura={3}
          className="traca-depois absolute inset-x-0 top-[42%] h-[26%] w-full palco:top-[34%] palco:h-[30%]"
        />

        <m.div
          style={{ x: xEquipe, scale: escalaEquipe, transformOrigin: "50% 100%" }}
          className="absolute bottom-0 left-1/2 aspect-[2200/1172] w-[max(150vw,calc(39svh*1.877))] -translate-x-[55%] sm:w-[max(112vw,calc(56svh*1.877))] palco:w-[min(88vw,calc(77svh*1.877))] palco:-translate-x-1/2"
        >
          <div className="entra-equipe relative size-full">
            <Image
              src="/imagens/equipe/time.webp"
              alt="Os seis profissionais da Pulso Sports lado a lado: Yumi Tachibana, Otávio Brandt, Caio Ferrante, Dandara Nogueira, Raul Montenegro e Lia Marins"
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 88vw, (min-width: 640px) 112vw, 155vw"
              className="object-contain object-bottom"
            />
            {equipe.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => abrir({ tipo: "profissional", id: p.id })}
                aria-label={`Ver o perfil de ${p.nome}, ${p.cargo}`}
                style={{ left: `${p.noGrupo.x - p.noGrupo.largura / 2}%`, width: `${p.noGrupo.largura}%`, top: `${p.noGrupo.topo}%` }}
                className="group absolute h-[62%] focus-visible:outline-none"
              >
                <span className="pointer-events-none absolute left-1/2 top-[56%] flex -translate-x-1/2 translate-y-2 flex-col whitespace-nowrap bg-amarelo px-4 py-2 text-left text-preto opacity-0 transition duration-300 ease-suave group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <span className="manchete text-xl uppercase">{p.nome}</span>
                  <span className="rotulo text-xs">{p.cargo}</span>
                </span>
              </button>
            ))}
          </div>
        </m.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34rem] bg-linear-to-t from-preto from-45% to-transparent sm:h-[30rem] palco:h-[58%] palco:from-22%" />

      <div className="conteiner pointer-events-none relative mt-auto grid items-end gap-x-10 gap-y-6 pb-7 lg:grid-cols-[1fr_24rem] lg:pb-11">
        <div className="entra" style={{ "--atraso": "0.35s" } as React.CSSProperties}>
          <h1 className="font-impacto text-[clamp(2.7rem,12.4vw,4.4rem)] uppercase leading-[1.06] lg:text-[clamp(4rem,6.4vw,7rem)]">
            <span className="sr-only">{site.nome}: </span>O esporte tem <br />
            um <span className="text-amarelo">pulso.</span>
          </h1>
          <p className="mt-3 max-w-[46ch] text-branco/80 max-sm:text-[0.9375rem] lg:mt-4 lg:text-lg">
            Seis jornalistas, uma redação e vinte e quatro horas por dia para contar o que o placar não mostra.
          </p>
        </div>
        <div
          className="entra pointer-events-auto grid gap-5"
          style={{ "--atraso": "0.5s" } as React.CSSProperties}
        >
          <NoArAgora grade={grade} equipe={equipe} />
          <div className="flex items-center gap-5 whitespace-nowrap pl-1 sm:gap-7">
            <a href="#jogos" className="corte rotulo flex h-12 items-center px-5 text-[0.9375rem] sm:px-7 font-bold text-preto">
              Ver os jogos
            </a>
            <a
              href="#noticias"
              className="rotulo group flex h-12 items-center gap-2 text-[0.9375rem] underline decoration-branco/40 underline-offset-8 transition-colors hover:text-amarelo hover:decoration-amarelo"
            >
              Ler as notícias
              <ArrowDown size={17} aria-hidden className="transition-transform group-hover:translate-y-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
