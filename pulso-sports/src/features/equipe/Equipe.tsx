import Image from "next/image";
import { Elo } from "@/components/ui/Elo";
import type { Profissional } from "./tipos";

/** Bloco da página inicial. */
export function Equipe({ equipe }: { equipe: Profissional[] }) {
  return (
    <section aria-labelledby="titulo-equipe" className="textura">
      <div className="secao conteiner">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-equipe" className="titulo-secao">Equipe</h2>
          <Elo href="/equipe" className="botao botao-escuro mb-2">Conheça a equipe</Elo>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
          {equipe.slice(0, 6).map((p) => (
            <li key={p.id}>
              <Elo href={`/equipe#${p.id}`} className="group relative isolate flex aspect-[4/5.6] items-end overflow-hidden bg-grafite">
                <span aria-hidden className="absolute -inset-y-6 left-[28%] -z-10 w-[48%] origin-bottom -skew-x-[10deg] scale-y-0 bg-amarelo transition-transform duration-500 ease-corte group-hover:scale-y-100 group-focus-visible:scale-y-100" />
                <Image src={p.imagem} alt="" fill sizes="(min-width: 1024px) 16vw, (min-width: 768px) 32vw, 48vw" className="-z-10 object-cover object-bottom" />
                <span className="block w-full bg-linear-to-t from-preto from-20% to-transparent p-4 pt-16">
                  <span className="inclinado block font-impacto text-2xl uppercase leading-[1.12]">{p.nome}</span>
                  <span className="mt-1 block text-sm text-branco/80">{p.cargo}</span>
                </span>
              </Elo>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
