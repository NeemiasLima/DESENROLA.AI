"use client";

import Image from "next/image";
import { usePainel } from "@/components/layout/Painel";
import { Revelar } from "@/components/ui/Revelar";
import type { Video } from "./tipos";

export function Videos({ videos }: { videos: Video[] }) {
  const { abrir } = usePainel();
  return (
    <section id="videos" aria-labelledby="titulo-videos" className="bg-preto-2">
      <div className="secao conteiner">
        <h2 id="titulo-videos" className="titulo-secao">
          Para ver com calma
        </h2>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v, i) => (
            <li key={v.id} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : ""}>
              <Revelar atraso={i ? (i - 1) * 0.08 : 0}>
                <button
                  type="button"
                  onClick={() => abrir({ tipo: "video", id: v.id })}
                  className={`group block w-full text-left ${i === 0 ? "relative" : ""}`}
                >
                  <span
                    className={`relative block overflow-hidden ${i === 0 ? "aspect-[4/5] sm:aspect-[21/10]" : "aspect-video"}`}
                  >
                    <Image
                      src={v.imagem}
                      alt={v.alt}
                      fill
                      sizes={i === 0 ? "100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
                      className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.04]"
                    />
                    {i === 0 && <span className="absolute inset-0 bg-linear-to-t from-preto via-preto/20 to-transparent" />}
                    <span className="rotulo absolute left-3 top-3 bg-preto px-3 py-1.5">
                      {v.fonte ? v.tipo : `${v.tipo}, em produção`}
                    </span>
                  </span>
                  <span className={i === 0 ? "absolute inset-x-0 bottom-0 block p-5 sm:p-9" : "mt-4 block"}>
                    <span
                      className={
                        i === 0
                          ? "block max-w-[20ch] font-impacto text-[clamp(2.2rem,4.6vw,4.4rem)] uppercase leading-[1.17]"
                          : "manchete block text-[1.75rem] transition-colors group-hover:text-amarelo"
                      }
                    >
                      {v.titulo}
                    </span>
                    <span className={`mt-2 block max-w-[52ch] ${i === 0 ? "text-branco/85 sm:text-lg" : "text-[0.9375rem] text-cinza"}`}>
                      {v.sinopse}
                    </span>
                  </span>
                </button>
              </Revelar>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
