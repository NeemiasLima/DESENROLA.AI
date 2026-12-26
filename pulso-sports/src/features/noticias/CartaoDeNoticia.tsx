import Image from "next/image";
import { Elo } from "@/components/ui/Elo";
import { dataCurta } from "@/lib/tempo";
import type { Noticia } from "./tipos";

/** Foto cheia, tarja da categoria e manchete por cima. */
export function CartaoDeNoticia({ noticia, grande = false, className = "" }: { noticia: Noticia; grande?: boolean; className?: string }) {
  return (
    <Quadro
      noticia={noticia}
      className={`group relative isolate flex items-end overflow-hidden bg-grafite ${grande ? "min-h-[30rem] lg:min-h-[38rem]" : "min-h-[19rem]"} ${className}`}
    >
      <Image
        src={noticia.imagem}
        alt={noticia.alt}
        fill
        sizes={grande ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
        className="-z-10 object-cover object-[50%_25%] transition-transform duration-700 ease-suave group-hover:scale-105"
      />
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/45 via-45% to-transparent to-85%" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-amarelo transition-transform duration-500 ease-suave group-hover:scale-x-100" />
      <span className={grande ? "block p-5 sm:p-9" : "block p-5"}>
        <span className="flex items-center gap-3">
          <span className="tarja">{noticia.categoria}</span>
          <span className="text-sm text-branco/85">{dataCurta(noticia.data)}{noticia.autor ? `, ${noticia.autor}` : noticia.externo && ", na ESPN"}</span>
        </span>
        <span
          className={`mt-3 block uppercase ${
            grande ? "inclinado font-impacto text-[clamp(2.1rem,4.6vw,4.25rem)] leading-[1.14]" : "manchete text-[1.75rem]"
          }`}
        >
          {noticia.titulo}
        </span>
        {grande && <span className="mt-3 block max-w-[60ch] text-branco/85 sm:text-lg">{noticia.linhaFina}</span>}
      </span>
    </Quadro>
  );
}

/** Notícia da casa abre aqui; a de outro veículo abre o original em outra aba. */
function Quadro({ noticia, ...resto }: { noticia: Noticia; className: string; children: React.ReactNode }) {
  return noticia.externo ? <a href={noticia.externo} target="_blank" rel="noreferrer" {...resto} /> : <Elo href={`/noticias/${noticia.slug}`} {...resto} />;
}
