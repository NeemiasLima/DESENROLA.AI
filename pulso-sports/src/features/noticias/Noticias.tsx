"use client";

import Image from "next/image";
import { useState } from "react";
import { usePainel } from "@/components/layout/Painel";
import { Abas } from "@/components/ui/Abas";
import { dataCurta } from "@/lib/tempo";
import { CATEGORIAS, type Noticia } from "./tipos";

const TODAS = "Todas";
const OPCOES = [TODAS, ...CATEGORIAS] as const;

function Meta({ noticia }: { noticia: Noticia }) {
  return (
    <span className="block text-sm text-cinza">
      {noticia.categoria}, {dataCurta(noticia.data)}
    </span>
  );
}

export function Noticias({ noticias }: { noticias: Noticia[] }) {
  const { abrir } = usePainel();
  const [categoria, setCategoria] = useState<(typeof OPCOES)[number]>(TODAS);

  const lista = noticias.filter((n) => categoria === TODAS || n.categoria === categoria);
  const ordenada =
    categoria === TODAS ? [...lista].sort((a, b) => (a.destaque ?? 9) - (b.destaque ?? 9)) : lista;
  const [principal, ...demais] = ordenada;
  const ler = (n: Noticia) => abrir({ tipo: "noticia", id: n.slug });

  return (
    <section id="noticias" aria-labelledby="titulo-noticias" className="secao conteiner">
      <h2 id="titulo-noticias" className="titulo-secao">Notícias</h2>
      <Abas rotulo="Filtrar por esporte" opcoes={OPCOES} valor={categoria} aoMudar={setCategoria} className="mt-4" />

      <div className="mt-6 grid items-start gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        <button type="button" onClick={() => ler(principal)} className="group block text-left sm:col-span-2 lg:row-span-2">
          <span className="relative block aspect-[16/10] overflow-hidden bg-grafite">
            <Image
              key={principal.slug}
              src={principal.imagem}
              alt={principal.alt}
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </span>
          <span className="mt-4 block">
            <Meta noticia={principal} />
          </span>
          <span className="manchete mt-1 block text-[clamp(2.1rem,4.4vw,3.75rem)] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-[6px]">
            {principal.titulo}
          </span>
          <span className="mt-3 block max-w-[62ch] text-lg text-branco/80">{principal.linhaFina}</span>
        </button>
        {demais.map((n) => (
          <button key={n.slug} type="button" onClick={() => ler(n)} className="group block text-left">
            <span className="relative mb-3 block aspect-[16/9] overflow-hidden bg-grafite">
              <Image
                src={n.imagem}
                alt={n.alt}
                fill
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 100vw"
                className="object-cover object-[50%_25%]"
              />
            </span>
            <Meta noticia={n} />
            <span className="manchete mt-1 block text-[1.7rem] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
              {n.titulo}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
