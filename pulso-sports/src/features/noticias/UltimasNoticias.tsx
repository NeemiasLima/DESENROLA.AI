"use client";

import Image from "next/image";
import { Search } from "lucide-react";
import { useState } from "react";
import { usePainel } from "@/components/layout/Painel";
import { Filtros } from "@/components/ui/Filtros";
import { normalizar } from "@/lib/texto";
import { CATEGORIAS, type Noticia } from "./tipos";

const OPCOES = ["Todas", ...CATEGORIAS] as const;

export function UltimasNoticias({ noticias }: { noticias: Noticia[] }) {
  const { abrir } = usePainel();
  const [categoria, setCategoria] = useState<(typeof OPCOES)[number]>("Todas");
  const [termo, setTermo] = useState("");

  const semFiltro = categoria === "Todas" && !termo.trim();
  const busca = normalizar(termo.trim());
  // Sem filtro, as três do topo já estão nos destaques logo acima.
  const lista = noticias.filter((n) =>
    semFiltro
      ? !n.destaque
      : (categoria === "Todas" || n.categoria === categoria) &&
        normalizar(`${n.titulo} ${n.linhaFina} ${n.categoria}`).includes(busca),
  );

  return (
    <section id="noticias" aria-labelledby="titulo-noticias" className="bg-preto-2">
      <div className="secao conteiner">
        <h2 id="titulo-noticias" className="titulo-secao">
          Últimas notícias
        </h2>
        <div className="mt-8 flex flex-col gap-5 border-b border-branco/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <Filtros rotulo="Filtrar por esporte" opcoes={OPCOES} valor={categoria} aoMudar={setCategoria} />
          <label className="flex h-11 items-center gap-3 border-b border-branco/30 transition-colors focus-within:border-amarelo lg:w-72">
            <Search size={18} aria-hidden className="text-cinza" />
            <span className="sr-only">Buscar nas notícias</span>
            <input
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar nas notícias"
              className="w-full bg-transparent outline-none placeholder:text-cinza"
            />
          </label>
        </div>

        <ul className="grid gap-x-14 lg:grid-cols-2">
          {lista.map((n) => (
            <li key={n.slug} className="border-b border-branco/15">
              <button
                type="button"
                onClick={() => abrir({ tipo: "noticia", id: n.slug })}
                className="group grid w-full grid-cols-[1fr_7rem] items-start gap-5 py-6 text-left sm:grid-cols-[1fr_12rem] sm:gap-7"
              >
                <span>
                  <span className="rotulo flex flex-wrap gap-x-3 text-cinza">
                    <span className="text-amarelo">{n.categoria}</span>
                    <span className="font-medium">
                      {n.formato}, {n.minutos} min
                    </span>
                  </span>
                  <span className="manchete mt-2 block text-[clamp(1.5rem,2.2vw,2.1rem)] transition-colors group-hover:text-amarelo">
                    {n.titulo}
                  </span>
                  <span className="mt-2 hidden text-[0.9375rem] text-cinza sm:block">{n.linhaFina}</span>
                </span>
                <span className="relative block aspect-square overflow-hidden sm:aspect-[4/3]">
                  <Image
                    src={n.imagem}
                    alt={n.alt}
                    fill
                    sizes="(min-width: 640px) 12rem, 7rem"
                    className="object-cover transition-transform duration-700 ease-suave group-hover:scale-[1.07]"
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {lista.length === 0 && (
            <div className="py-16">
              <p className="manchete text-3xl">Nenhuma notícia com esse filtro.</p>
              <button
                type="button"
                onClick={() => {
                  setTermo("");
                  setCategoria("Todas");
                }}
                className="rotulo mt-4 min-h-11 underline decoration-amarelo underline-offset-8 hover:text-amarelo"
              >
                Limpar e ver todas
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
