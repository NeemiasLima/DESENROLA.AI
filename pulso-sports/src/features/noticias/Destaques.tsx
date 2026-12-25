"use client";

import Image from "next/image";
import { usePainel } from "@/components/layout/Painel";
import { Revelar } from "@/components/ui/Revelar";
import type { Noticia } from "./tipos";

function Meta({ noticia }: { noticia: Noticia }) {
  return (
    <span className="rotulo flex flex-wrap gap-x-3 text-cinza">
      <span className="text-amarelo">{noticia.categoria}</span>
      <span className="font-medium">
        {noticia.formato}, {noticia.minutos} min
      </span>
    </span>
  );
}

export function Destaques({ noticias }: { noticias: Noticia[] }) {
  const { abrir } = usePainel();
  const [principal, ...demais] = noticias
    .filter((n) => n.destaque)
    .sort((a, b) => (a.destaque ?? 9) - (b.destaque ?? 9));

  return (
    <section aria-labelledby="titulo-destaques" className="secao conteiner">
      <h2 id="titulo-destaques" className="sr-only">
        Destaques
      </h2>
      <div className="grid gap-x-8 gap-y-10 lg:grid-cols-[1.9fr_1fr]">
        <Revelar className="h-full">
          <button
            type="button"
            onClick={() => abrir({ tipo: "noticia", id: principal.slug })}
            className="group relative block h-full w-full overflow-hidden text-left"
          >
            <span className="relative block aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-full lg:min-h-[36rem]">
              <Image
                src={principal.imagem}
                alt={principal.alt}
                fill
                sizes="(min-width: 1024px) 62vw, 100vw"
                className="object-cover object-[60%_20%] transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-linear-to-t from-preto via-preto/65 to-transparent to-85% sm:via-preto/45 sm:to-75%" />
            </span>
            <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-9">
              <Meta noticia={principal} />
              <span className="mt-3 block max-w-[18ch] font-impacto text-[clamp(2.3rem,4.7vw,4.6rem)] uppercase leading-[1.17] text-balance">
                {principal.titulo}
              </span>
              <span className="mt-3 block max-w-[52ch] text-branco/85 sm:text-lg">{principal.linhaFina}</span>
            </span>
          </button>
        </Revelar>
        <div className="grid content-between gap-10 sm:grid-cols-2 lg:grid-cols-1">
          {demais.map((n, i) => (
            <Revelar key={n.slug} atraso={0.1 * (i + 1)}>
              <button
                type="button"
                onClick={() => abrir({ tipo: "noticia", id: n.slug })}
                className="group block w-full text-left"
              >
                <span className="relative mb-4 block aspect-[16/9] overflow-hidden">
                  <Image
                    src={n.imagem}
                    alt={n.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.05]"
                  />
                </span>
                <Meta noticia={n} />
                <span className="manchete mt-2 block text-[clamp(1.7rem,2.3vw,2.2rem)] transition-colors group-hover:text-amarelo">
                  {n.titulo}
                </span>
              </button>
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}
