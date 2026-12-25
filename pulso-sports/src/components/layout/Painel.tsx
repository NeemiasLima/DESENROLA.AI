"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import Image from "next/image";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialogo } from "@/components/ui/Dialogo";
import type { Profissional } from "@/features/equipe/tipos";
import type { Noticia } from "@/features/noticias/tipos";
import { dataPorExtenso } from "@/lib/tempo";

type Alvo = { tipo: "noticia" | "profissional"; id: string };
type Contexto = { abrir: (alvo: Alvo) => void };

const PainelContexto = createContext<Contexto | null>(null);

export function usePainel() {
  const contexto = useContext(PainelContexto);
  if (!contexto) throw new Error("usePainel precisa estar dentro de <ProvedorDoPainel>");
  return contexto;
}

type Props = { noticias: Noticia[]; equipe: Profissional[]; children: React.ReactNode };

/** Guarda qual ficha está aberta e a exibe sobre a página. */
export function ProvedorDoPainel({ noticias, equipe, children }: Props) {
  const [alvo, setAlvo] = useState<Alvo | null>(null);
  const abrir = useCallback((novo: Alvo) => setAlvo(novo), []);
  const contexto = useMemo(() => ({ abrir }), [abrir]);

  const noticia = alvo?.tipo === "noticia" ? noticias.find((n) => n.slug === alvo.id) : undefined;
  const profissional = alvo?.tipo === "profissional" ? equipe.find((p) => p.id === alvo.id) : undefined;

  return (
    <PainelContexto value={contexto}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
      <Dialogo
        aberto={Boolean(noticia ?? profissional)}
        aoFechar={() => setAlvo(null)}
        titulo={noticia?.titulo ?? profissional?.nome ?? "Detalhes"}
      >
        {noticia && <Materia noticia={noticia} />}
        {profissional && <Perfil profissional={profissional} />}
      </Dialogo>
    </PainelContexto>
  );
}

function Materia({ noticia }: { noticia: Noticia }) {
  return (
    <article>
      <div className="relative aspect-[16/9] bg-grafite">
        <Image src={noticia.imagem} alt={noticia.alt} fill sizes="60rem" className="object-cover" />
      </div>
      <p className="px-5 pt-2 text-xs text-cinza sm:px-10">
        Foto:{" "}
        <a href={noticia.credito.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-branco">
          {noticia.credito.texto}
        </a>
      </p>
      <div className="mx-auto max-w-[46rem] px-5 pb-12 pt-7 sm:px-10">
        <p className="text-sm text-cinza">{noticia.categoria}</p>
        <h2 className="manchete mt-1 text-[clamp(2.1rem,5vw,3.4rem)]">{noticia.titulo}</h2>
        <p className="mt-3 text-lg text-branco/80">{noticia.linhaFina}</p>
        <p className="mt-5 border-b border-branco/15 pb-5 text-sm text-cinza">
          Redação Pulso Sports, <time dateTime={noticia.data}>{dataPorExtenso(noticia.data)}</time>
        </p>
        <div className="mt-6 space-y-5 text-[1.0625rem] leading-[1.75] text-branco/90">
          {noticia.corpo.map((paragrafo) => (
            <p key={paragrafo.slice(0, 32)}>{paragrafo}</p>
          ))}
        </div>
        <p className="mt-8 border-t border-branco/15 pt-5 text-sm leading-7 text-cinza">
          Com informações de{" "}
          {noticia.fontes.map((f, i) => (
            <span key={f.url}>
              {i > 0 && (i === noticia.fontes.length - 1 ? " e " : ", ")}
              <a href={f.url} target="_blank" rel="noreferrer" className="text-branco underline underline-offset-4 hover:text-amarelo">
                {f.nome}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </article>
  );
}

function Perfil({ profissional }: { profissional: Profissional }) {
  return (
    <article className="grid sm:grid-cols-[1fr_1.1fr]">
      <div className="relative aspect-[5/4] bg-grafite sm:aspect-auto sm:min-h-[28rem]">
        <Image
          src={profissional.imagem}
          alt={`Retrato de ${profissional.nome}`}
          fill
          sizes="(min-width: 640px) 28rem, 100vw"
          className="object-cover object-bottom"
        />
      </div>
      <div className="px-5 py-9 sm:px-9 sm:py-14">
        <h2 className="font-impacto text-[clamp(2.4rem,4.6vw,3.3rem)] uppercase leading-[1.15]">{profissional.nome}</h2>
        <p className="mt-1 text-lg text-cinza">{profissional.cargo}</p>
        <p className="mt-5 text-branco/90">{profissional.bio}</p>
        <dl className="mt-6 grid gap-4 border-t border-branco/15 pt-5">
          <div>
            <dt className="text-sm text-cinza">Especialidade</dt>
            <dd>{profissional.especialidade}</dd>
          </div>
          <div>
            <dt className="text-sm text-cinza">Programa</dt>
            <dd>{profissional.programa}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
