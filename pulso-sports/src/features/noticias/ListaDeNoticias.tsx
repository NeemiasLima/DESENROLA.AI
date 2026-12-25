"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Elo } from "@/components/ui/Elo";
import { normalizar, paraSlug } from "@/lib/texto";
import { CartaoDeNoticia } from "./CartaoDeNoticia";
import type { Noticia } from "./tipos";

const POR_VEZ = 9;

/** Página de notícias: categorias são páginas próprias, a busca filtra aqui. */
export function ListaDeNoticias({ noticias, categorias, atual }: { noticias: Noticia[]; categorias: string[]; atual?: string }) {
  const [termo, setTermo] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  const lista = noticias.filter((n) => {
    const texto = normalizar(`${n.titulo} ${n.linhaFina} ${n.categoria} ${n.corpo.join(" ")}`);
    return palavras.every((p) => texto.includes(p));
  });
  const abas = [{ nome: "Todas", href: "/noticias" }, ...categorias.map((c) => ({ nome: c, href: `/categorias/${paraSlug(c)}` }))];

  return (
    <div className="conteiner py-8 sm:py-10">
      <div className="flex flex-col gap-4 border-b border-branco/20 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Categorias" className="rolagem-x -mx-5 flex gap-6 px-5 sm:mx-0 sm:px-0">
          {abas.map((a) => (
            <Elo
              key={a.href}
              href={a.href}
              aria-current={(atual ?? "Todas") === a.nome ? "page" : undefined}
              className="flex min-h-12 shrink-0 items-center border-b-4 border-transparent font-interface text-sm font-extrabold uppercase text-cinza transition-colors hover:text-branco aria-[current]:border-amarelo aria-[current]:text-branco"
            >
              {a.nome}
            </Elo>
          ))}
        </nav>
        <label className="flex h-12 items-center gap-3 bg-grafite px-4 focus-within:outline-2 focus-within:outline-amarelo lg:w-80">
          <Search size={18} aria-hidden className="text-cinza" />
          <span className="sr-only">Buscar nas notícias</span>
          <input
            type="search"
            value={termo}
            onChange={(e) => {
              setTermo(e.target.value);
              setLimite(POR_VEZ);
            }}
            placeholder="Buscar nas notícias"
            className="w-full bg-transparent outline-none placeholder:text-cinza"
          />
        </label>
      </div>

      <div aria-live="polite">
        {lista.length === 0 ? (
          <div className="py-20">
            <p className="font-impacto text-3xl uppercase">Nenhuma notícia encontrada</p>
            {termo && (
              <button type="button" onClick={() => setTermo("")} className="botao botao-escuro mt-5">
                Limpar a busca
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {lista.slice(0, limite).map((n, i) => (
              <CartaoDeNoticia key={n.slug} noticia={n} grande={i === 0 && !termo} className={i === 0 && !termo ? "sm:col-span-2 lg:row-span-2" : ""} />
            ))}
          </div>
        )}
      </div>
      {lista.length > limite && (
        <button type="button" onClick={() => setLimite(limite + POR_VEZ)} className="botao mt-8">
          Mostrar mais
        </button>
      )}
    </div>
  );
}
