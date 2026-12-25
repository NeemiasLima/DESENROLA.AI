"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialogo } from "@/components/ui/Dialogo";
import type { Competicao } from "@/features/competicoes/tipos";
import type { Profissional } from "@/features/equipe/tipos";
import type { Noticia } from "@/features/noticias/tipos";
import { normalizar } from "@/lib/texto";
import { usePainel } from "./Painel";

type Props = {
  aberta: boolean;
  aoFechar: () => void;
  noticias: Noticia[];
  equipe: Profissional[];
  competicoes: Competicao[];
};

type Resultado = { chave: string; titulo: string; tipo: string; indice: string; agir: () => void };

export function Busca({ aberta, aoFechar, noticias, equipe, competicoes }: Props) {
  const { abrir } = usePainel();
  const [termo, setTermo] = useState("");

  const itens = useMemo<Resultado[]>(
    () => [
      ...noticias.map((n) => ({
        chave: n.slug,
        titulo: n.titulo,
        tipo: n.categoria,
        indice: normalizar([n.titulo, n.linhaFina, n.categoria, n.formato, ...n.corpo].join(" ")),
        agir: () => abrir({ tipo: "noticia", id: n.slug }),
      })),
      ...equipe.map((p) => ({
        chave: p.id,
        titulo: p.nome,
        tipo: p.cargo,
        indice: normalizar([p.nome, p.cargo, p.especialidade, p.programa].join(" ")),
        agir: () => abrir({ tipo: "profissional", id: p.id }),
      })),
      ...competicoes.map((c) => ({
        chave: c.id,
        titulo: c.nome,
        tipo: `Competição de ${c.modalidade}`,
        indice: normalizar([c.nome, c.modalidade, c.abrangencia, c.resumo].join(" ")),
        agir: () => document.getElementById("competicoes")?.scrollIntoView(),
      })),
    ],
    [abrir, noticias, equipe, competicoes],
  );

  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  const resultados = palavras.length
    ? itens.filter((i) => palavras.every((p) => i.indice.includes(p)))
    : itens.slice(0, 5);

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
          const primeiro = resultados[0];
          if (!primeiro) return;
          fechar();
          primeiro.agir();
        }}
        className="sticky top-0 z-10 flex items-center gap-4 border-b border-branco/12 bg-preto-2 py-3 pl-5 pr-20 sm:pl-8"
      >
        <Search size={22} aria-hidden className="shrink-0 text-amarelo" />
        <input
          autoFocus
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Notícia, pessoa ou competição"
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
            <li key={r.chave} className="border-b border-branco/8 last:border-0">
              <button
                type="button"
                onClick={() => {
                  fechar();
                  r.agir();
                }}
                className="group flex min-h-14 w-full items-baseline justify-between gap-6 py-3 text-left"
              >
                <span className="manchete text-xl font-semibold transition-colors group-hover:text-amarelo">{r.titulo}</span>
                <span className="rotulo shrink-0 font-medium text-cinza max-sm:max-w-28 max-sm:text-right">{r.tipo}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Dialogo>
  );
}
