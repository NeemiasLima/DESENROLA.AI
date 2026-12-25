"use client";

import Image from "next/image";
import { usePainel } from "@/components/layout/Painel";
import { Revelar } from "@/components/ui/Revelar";
import type { Profissional } from "./tipos";

export function Equipe({ equipe }: { equipe: Profissional[] }) {
  const { abrir } = usePainel();
  return (
    <section id="equipe" aria-labelledby="titulo-equipe" className="secao conteiner">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <h2 id="titulo-equipe" className="titulo-secao">
          Quem dá o pulso
        </h2>
        <p className="max-w-[40ch] text-cinza lg:mb-3 lg:text-lg">
          Âncora, narrador, comentarista, repórteres e um correspondente que já viu de tudo.
        </p>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-1.5 lg:grid-cols-3">
        {equipe.map((p, i) => (
          <li key={p.id}>
            <Revelar atraso={(i % 3) * 0.08}>
              <button
                type="button"
                onClick={() => abrir({ tipo: "profissional", id: p.id })}
                className="group relative block aspect-[4/5.4] w-full overflow-hidden bg-grafite text-left sm:aspect-square"
              >
                <span
                  aria-hidden
                  className="absolute -inset-y-6 left-[30%] w-[46%] origin-bottom -skew-x-[10deg] scale-y-0 bg-amarelo transition-transform duration-500 ease-corte group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <Image
                  src={p.imagem}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="object-cover object-bottom transition-transform duration-700 ease-suave group-hover:scale-[1.03] sm:object-contain"
                />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-preto to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <span className="block font-impacto text-[clamp(1.45rem,2.7vw,2.6rem)] uppercase leading-[1.08]">{p.nome}</span>
                  <span className="rotulo mt-1 block font-medium text-branco/80 max-sm:text-xs sm:text-[0.9375rem]">{p.cargo}</span>
                </span>
              </button>
            </Revelar>
          </li>
        ))}
      </ul>
    </section>
  );
}
