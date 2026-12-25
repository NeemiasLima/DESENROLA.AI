import Image from "next/image";
import type { Competicao } from "@/features/competicoes/tipos";
import { Escudo } from "@/features/jogos/Escudo";
import { timePorNome } from "@/features/jogos/escudos";

/** Versões abertas das fotos, para o quadro grande do líder. */
const FOTO_LARGA: Record<string, string> = { "haaland.webp": "haaland-largo.webp", "raphinha.webp": "raphinha-largo.webp" };

/** Goleadores: o líder em destaque e os outros comparados em barras. */
export function Artilheiros({ competicao }: { competicao: Competicao }) {
  const [lider, ...demais] = competicao.artilharia;
  if (!lider) return null;
  const timeDoLider = timePorNome(lider.time);
  const foto = lider.foto && `/imagens/jogadores/${FOTO_LARGA[lider.foto] ?? lider.foto}`;

  const recorte = timeDoLider?.jogador?.nome === lider.nome ? `/imagens/recortes/${timeDoLider.jogador.foto}` : undefined;

  return (
    <div className="grid overflow-hidden bg-preto-2 lg:grid-cols-[1.35fr_1fr]">
      <div className="relative isolate flex min-h-[23rem] items-end overflow-hidden sm:min-h-[30rem]" style={{ background: timeDoLider?.cor }}>
        {foto && <Image src={foto} alt={`${lider.nome}, do ${lider.time}`} fill sizes="(min-width: 1024px) 55vw, 100vw" className="-z-10 object-cover object-top" />}
        {!foto && recorte && (
          <Image src={recorte} alt={`${lider.nome}, do ${lider.time}`} fill sizes="(min-width: 1024px) 40vw, 80vw" className="-z-10 object-contain object-bottom pt-6" />
        )}
        {timeDoLider && !foto && !recorte && (
          <span aria-hidden className="absolute -right-10 -top-10 -z-10 size-[22rem] opacity-30 sm:size-[30rem]">
            <Escudo time={timeDoLider} className="size-full" />
          </span>
        )}
        <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/25 to-transparent" />
        <div className="flex w-full items-end justify-between gap-4 p-5 sm:p-8">
          <div>
            <p className="flex items-center gap-2.5 font-interface text-sm font-bold">
              {timeDoLider && <Escudo time={timeDoLider} className="size-8" />}
              {lider.time}
            </p>
            <p className="inclinado mt-1 font-impacto text-[clamp(2rem,4.4vw,4rem)] uppercase leading-[1.12]">{lider.nome}</p>
          </div>
          <p className="shrink-0 text-right">
            <span className="numeros inclinado block font-impacto text-[clamp(5rem,11vw,10rem)] leading-[0.95] text-amarelo">{lider.gols}</span>
            <span className="font-interface text-sm font-bold uppercase">gols</span>
          </p>
        </div>
      </div>
      <ol start={2} className="flex flex-col">
        {demais.map((a, i) => {
          const time = timePorNome(a.time);
          return (
            <li key={a.nome} className="relative isolate flex flex-1 items-center gap-4 border-b border-branco/12 px-5 py-3.5 last:border-0 sm:px-7">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 -z-10 opacity-45"
                style={{ width: `${(a.gols / lider.gols) * 100}%`, background: `linear-gradient(90deg, transparent, ${time?.cor ?? "#3a3a3a"})` }}
              />
              <span className="numeros w-5 font-impacto text-xl text-cinza">{i + 2}</span>
              <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-grafite">
                {a.foto ? (
                  <Image src={`/imagens/jogadores/${a.foto}`} alt="" fill sizes="4rem" className="object-cover object-top" />
                ) : (
                  time && (
                    <span className="absolute inset-2.5">
                      <Escudo time={time} className="size-full" />
                    </span>
                  )
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="manchete block text-xl sm:text-2xl">{a.nome}</span>
                <span className="block text-sm text-cinza">{a.time}</span>
              </span>
              <span className="numeros font-impacto text-4xl">{a.gols}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
