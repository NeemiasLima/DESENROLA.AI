"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialogo } from "@/components/ui/Dialogo";
import type { Profissional } from "@/features/equipe/tipos";
import type { Noticia } from "@/features/noticias/tipos";
import type { Video } from "@/features/videos/tipos";
import { urlDoPlayer } from "@/features/videos/servico";
import { dataPorExtenso } from "@/lib/tempo";

type Alvo = { tipo: "noticia" | "profissional" | "video"; id: string };
type Contexto = { abrir: (alvo: Alvo) => void };

const PainelContexto = createContext<Contexto | null>(null);

export function usePainel() {
  const contexto = useContext(PainelContexto);
  if (!contexto) throw new Error("usePainel precisa estar dentro de <ProvedorDoPainel>");
  return contexto;
}

type Props = { noticias: Noticia[]; equipe: Profissional[]; videos: Video[]; children: React.ReactNode };

/** Guarda qual ficha está aberta e a exibe sobre a página. */
export function ProvedorDoPainel({ noticias, equipe, videos, children }: Props) {
  const [alvo, setAlvo] = useState<Alvo | null>(null);
  const abrir = useCallback((novo: Alvo) => setAlvo(novo), []);
  const contexto = useMemo(() => ({ abrir }), [abrir]);

  const noticia = alvo?.tipo === "noticia" ? noticias.find((n) => n.slug === alvo.id) : undefined;
  const profissional = alvo?.tipo === "profissional" ? equipe.find((p) => p.id === alvo.id) : undefined;
  const video = alvo?.tipo === "video" ? videos.find((v) => v.id === alvo.id) : undefined;
  const pessoa = (id: string) => equipe.find((p) => p.id === id);

  return (
    <PainelContexto value={contexto}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
      <Dialogo
        aberto={Boolean(noticia ?? profissional ?? video)}
        aoFechar={() => setAlvo(null)}
        titulo={noticia?.titulo ?? profissional?.nome ?? video?.titulo ?? "Detalhes"}
      >
        {noticia && <Materia key={noticia.slug} noticia={noticia} autor={pessoa(noticia.autor)} abrir={abrir} />}
        {profissional && (
          <Perfil
            key={profissional.id}
            profissional={profissional}
            materias={noticias.filter((n) => n.autor === profissional.id)}
            abrir={abrir}
          />
        )}
        {video && <FichaDeVideo key={video.id} video={video} quem={pessoa(video.profissional)} />}
      </Dialogo>
    </PainelContexto>
  );
}

function Materia({ noticia, autor, abrir }: { noticia: Noticia; autor?: Profissional } & Contexto) {
  return (
    <article>
      <div className="relative aspect-[16/8]">
        <Image src={noticia.imagem} alt={noticia.alt} fill sizes="60rem" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-preto-2 to-transparent to-60%" />
      </div>
      <div className="relative mx-auto -mt-12 max-w-[44rem] px-5 pb-14 sm:-mt-20 sm:px-8">
        <p className="rotulo text-amarelo">
          {noticia.categoria} · {noticia.formato}
        </p>
        <h2 className="manchete mt-3 text-[clamp(2.1rem,5vw,3.4rem)]">{noticia.titulo}</h2>
        <p className="mt-4 text-lg leading-relaxed text-cinza">{noticia.linhaFina}</p>
        <div className="mt-7 flex items-center gap-3 border-y border-branco/12 py-4">
          {autor && (
            <button
              type="button"
              onClick={() => abrir({ tipo: "profissional", id: autor.id })}
              className="group flex min-h-11 items-center gap-3 text-left"
            >
              <span className="relative size-11 overflow-hidden bg-grafite">
                <Image src={autor.imagem} alt="" fill sizes="3rem" className="scale-[1.7] object-cover object-[50%_0%] origin-top" />
              </span>
              <span className="rotulo">
                <span className="block group-hover:text-amarelo">{autor.nome}</span>
                <span className="block font-medium text-cinza">{autor.cargo}</span>
              </span>
            </button>
          )}
          <p className="rotulo ml-auto text-right font-medium text-cinza">
            <time dateTime={noticia.data}>{dataPorExtenso(noticia.data)}</time>
            <span className="block">{noticia.minutos} min de leitura</span>
          </p>
        </div>
        <div className="mt-8 space-y-5 text-[1.0625rem] leading-[1.75] text-branco/88">
          {noticia.corpo.map((paragrafo) => (
            <p key={paragrafo.slice(0, 32)}>{paragrafo}</p>
          ))}
        </div>
        {noticia.fontes && (
          <div className="mt-9 border-t border-branco/12 pt-5">
            <h3 className="rotulo text-cinza">Fontes</h3>
            <ul className="mt-1">
              {noticia.fontes.map((fonte) => (
                <li key={fonte.url}>
                  <a
                    href={fonte.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 underline decoration-branco/30 underline-offset-4 hover:text-amarelo"
                  >
                    {fonte.nome} <ExternalLink size={15} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

function Perfil({ profissional, materias, abrir }: { profissional: Profissional; materias: Noticia[] } & Contexto) {
  return (
    <article className="grid sm:grid-cols-[1fr_1.15fr]">
      <div className="relative aspect-[5/4] bg-grafite sm:aspect-auto sm:min-h-[32rem]">
        <Image
          src={profissional.imagem}
          alt={`Retrato de ${profissional.nome}`}
          fill
          sizes="(min-width: 640px) 28rem, 100vw"
          className="object-cover object-bottom"
        />
      </div>
      <div className="px-5 py-9 sm:px-9 sm:py-14">
        <h2 className="font-impacto text-[clamp(2.6rem,5vw,3.6rem)] uppercase leading-[1.05]">{profissional.nome}</h2>
        <p className="manchete mt-2 text-2xl font-semibold text-amarelo">{profissional.cargo}</p>
        <p className="mt-5 text-branco/88">{profissional.bio}</p>
        <dl className="mt-7 grid gap-4 border-t border-branco/12 pt-6">
          <div>
            <dt className="rotulo text-cinza">Especialidade</dt>
            <dd>{profissional.especialidade}</dd>
          </div>
          <div>
            <dt className="rotulo text-cinza">Programa</dt>
            <dd>{profissional.programa}</dd>
          </div>
        </dl>
        {materias.length > 0 && (
          <div className="mt-7 border-t border-branco/12 pt-6">
            <h3 className="rotulo text-cinza">Assina na Pulso</h3>
            <ul className="mt-2">
              {materias.map((m) => (
                <li key={m.slug}>
                  <button
                    type="button"
                    onClick={() => abrir({ tipo: "noticia", id: m.slug })}
                    className="manchete min-h-11 py-2 text-left text-xl font-semibold transition-colors hover:text-amarelo"
                  >
                    {m.titulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

function FichaDeVideo({ video, quem }: { video: Video; quem?: Profissional }) {
  return (
    <article>
      <div className="relative aspect-video bg-preto">
        {video.fonte ? (
          <iframe
            src={urlDoPlayer(video.fonte)}
            title={video.titulo}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <Image src={video.imagem} alt={video.alt} fill sizes="60rem" className="object-cover" />
        )}
      </div>
      <div className="px-5 py-8 sm:px-9">
        <p className="rotulo text-amarelo">{video.tipo}</p>
        <h2 className="manchete mt-2 text-[clamp(2rem,4.5vw,3rem)]">{video.titulo}</h2>
        <p className="mt-4 max-w-[60ch] text-branco/88">{video.sinopse}</p>
        {quem && <p className="mt-4 text-cinza">Com {quem.nome}</p>}
        {!video.fonte && (
          <p className="mt-6 border-t border-branco/12 pt-5 text-cinza">
            Este vídeo está em produção. O player aparece aqui quando ele for publicado.
          </p>
        )}
      </div>
    </article>
  );
}
