"use client";

import Image from "next/image";
import { useState } from "react";
import { Abas } from "@/components/ui/Abas";
import { Dialogo } from "@/components/ui/Dialogo";
import { dataCurta } from "@/lib/tempo";
import { origemDoVideo, urlDoPlayer } from "./regras";
import type { Video } from "./tipos";

const TODOS = "Todos";

/** YouTube e Vimeo tocam aqui; os demais abrem no site de quem publicou. */
export function ListaDeVideos({ videos, comFiltro = false }: { videos: Video[]; comFiltro?: boolean }) {
  const [tipo, setTipo] = useState(TODOS);
  const [aberto, setAberto] = useState<Video | null>(null);
  const tipos = [TODOS, ...new Set(videos.map((v) => v.tipo))];
  const lista = videos.filter((v) => tipo === TODOS || v.tipo === tipo);

  return (
    <>
      {comFiltro && tipos.length > 2 && <Abas rotulo="Filtrar vídeos" opcoes={tipos} valor={tipo} aoMudar={setTipo} />}
      {lista.length === 0 && <p className="py-16 font-impacto text-3xl uppercase">Nenhum vídeo publicado ainda</p>}
      <ul className="mt-6 grid gap-x-2 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {lista.map((v) => {
          const player = urlDoPlayer(v.url);
          const conteudo = (
            <>
              <span className="relative block aspect-video overflow-hidden bg-grafite">
                <Image src={v.imagem} alt={v.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-suave group-hover:scale-105" />
                <span className="tarja absolute bottom-3 left-4">{v.tipo}</span>
              </span>
              <span className="manchete mt-3 block text-2xl uppercase group-hover:text-amarelo">{v.titulo}</span>
              <span className="mt-1 block text-[0.9375rem] text-cinza">{v.sinopse}</span>
              <span className="mt-2 block text-sm text-cinza">
                {dataCurta(v.data)}
                {player ? "" : `, assista em ${origemDoVideo(v.url)}`}
              </span>
            </>
          );
          return (
            <li key={v.id}>
              {player ? (
                <button type="button" onClick={() => setAberto(v)} className="group block w-full text-left">{conteudo}</button>
              ) : (
                <a href={v.url} target="_blank" rel="noreferrer" className="group block">{conteudo}</a>
              )}
            </li>
          );
        })}
      </ul>
      <Dialogo aberto={aberto !== null} aoFechar={() => setAberto(null)} titulo={aberto?.titulo ?? "Vídeo"}>
        {aberto && (
          <>
            <div className="relative aspect-video bg-preto">
              <iframe
                src={urlDoPlayer(aberto.url)}
                title={aberto.titulo}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full"
              />
            </div>
            <div className="p-5 sm:p-8">
              <h2 className="manchete text-3xl uppercase">{aberto.titulo}</h2>
              <p className="mt-2 text-branco/85">{aberto.sinopse}</p>
              <a href={aberto.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amarelo">
                Abrir em {origemDoVideo(aberto.url)}
              </a>
            </div>
          </>
        )}
      </Dialogo>
    </>
  );
}
