"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Dialogo } from "@/components/ui/Dialogo";
import { Elo, endereco } from "@/components/ui/Elo";
import { normalizar } from "@/lib/texto";

export type ItemDeBusca = { titulo: string; tipo: string; href: string; texto: string };

export function Busca({ aberta, aoFechar, indice }: { aberta: boolean; aoFechar: () => void; indice: ItemDeBusca[] }) {
  const [termo, setTermo] = useState("");
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  const resultados = palavras.length
    ? indice.filter((i) => palavras.every((p) => normalizar(`${i.titulo} ${i.tipo} ${i.texto}`).includes(p))).slice(0, 20)
    : indice.slice(0, 5);

  const fechar = () => {
    setTermo("");
    aoFechar();
  };

  return (
    <Dialogo aberto={aberta} aoFechar={fechar} titulo="Busca" className="sm:mt-[10dvh]! sm:max-h-[76dvh]!">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (resultados[0]) window.location.assign(endereco(resultados[0].href));
        }}
        className="sticky top-0 z-10 flex items-center gap-4 border-b border-branco/12 bg-preto-2 py-3 pl-5 pr-20 sm:pl-8"
      >
        <Search size={22} aria-hidden className="shrink-0 text-amarelo" />
        <input
          autoFocus
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Notícia, time, pessoa ou competição"
          aria-label="O que você procura?"
          className="manchete h-12 w-full bg-transparent text-2xl font-semibold outline-none placeholder:text-cinza sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
        />
      </form>
      <div className="px-5 py-5 sm:px-8 sm:pb-8">
        <p className="rotulo text-cinza" aria-live="polite">
          {palavras.length === 0
            ? "Mais recentes"
            : resultados.length === 0
              ? `Nada encontrado para "${termo}". Tente o nome de um esporte.`
              : `${resultados.length} ${resultados.length === 1 ? "resultado" : "resultados"}`}
        </p>
        <ul className="mt-2">
          {resultados.map((r) => (
            <li key={r.href} className="border-b border-branco/8 last:border-0">
              <Elo href={r.href} onClick={fechar} className="group flex min-h-14 items-baseline justify-between gap-6 py-3">
                <span className="manchete text-xl font-semibold group-hover:text-amarelo">{r.titulo}</span>
                <span className="shrink-0 text-sm text-cinza">{r.tipo}</span>
              </Elo>
            </li>
          ))}
        </ul>
      </div>
    </Dialogo>
  );
}
