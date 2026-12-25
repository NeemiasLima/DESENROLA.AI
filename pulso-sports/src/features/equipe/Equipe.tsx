"use client";

import Image from "next/image";
import { usePainel } from "@/components/layout/Painel";
import type { Profissional } from "./tipos";

export function Equipe({ equipe }: { equipe: Profissional[] }) {
  const { abrir } = usePainel();
  return (
    <section id="equipe" aria-labelledby="titulo-equipe" className="secao conteiner">
      <h2 id="titulo-equipe" className="titulo-secao">Equipe</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
        {equipe.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => abrir({ tipo: "profissional", id: p.id })} className="group block w-full text-left">
              <span className="relative block aspect-[4/5] overflow-hidden bg-grafite transition-colors group-hover:bg-[#2f2f2f]">
                <Image src={p.imagem} alt="" fill sizes="(min-width: 1024px) 16vw, (min-width: 768px) 32vw, 48vw" className="object-cover object-bottom" />
              </span>
              <span className="manchete mt-3 block text-2xl">{p.nome}</span>
              <span className="block text-sm text-cinza">{p.cargo}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
