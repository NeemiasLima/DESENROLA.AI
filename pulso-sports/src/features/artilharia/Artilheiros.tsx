import Image from "next/image";
import type { Competicao } from "@/features/competicoes/tipos";
import { Escudo } from "@/features/jogos/Escudo";
import { timePorNome } from "@/features/jogos/escudos";
import { Camisa } from "./Camisa";

/** Líderes com foto aberta, para o quadro grande: haaland.webp vira haaland-largo.webp. */
const COM_FOTO_LARGA = new Set(["haaland-2026", "raphinha-2026", "pedro-2026", "robson-2026", "chiqueti-2026", "wellisson-2026", "dellatorre-2026", "jhuan-2026", "kaiojorge-2026", "viveros-2026", "calleri-2026", "gabigol-2026", "mbappe-26", "mbappe-franca", "doncic-2026", "antonelli", "douglas-2026", "miyazawa", "vina-2026", "tiago-2026"]);

/** Aceita o nome do arquivo ou o endereço de uma imagem enviada pelo painel. */
const endereco = (foto: string) => (foto.startsWith("/") ? foto : `/imagens/jogadores/${foto}`);

const larga = (foto: string) => {
  if (foto.startsWith("/")) return foto;
  const nome = foto.replace(".webp", "");
  return `/imagens/jogadores/${nome}${COM_FOTO_LARGA.has(nome) ? "-largo" : ""}.webp`;
};

/** Quem mais marcou: o líder em destaque e os outros comparados em barras. */
export function Artilheiros({ competicao }: { competicao: Competicao }) {
  const [lider, ...demais] = competicao.artilharia;
  if (!lider) return null;
  const { artilhariaMedida: medida } = competicao;
  const numero = (n: number) => (/ por /.test(medida) ? n.toFixed(1).replace(".", ",") : String(n));
  const timeDoLider = timePorNome(lider.time);
  // Sem vice, o quadro ocuparia a tela toda e cortaria o rosto: a foto vai inteira, com o nome ao lado.
  const sozinho = demais.length === 0;

  const legenda = (
    <div className={`flex w-full justify-between gap-4 p-5 sm:p-8 ${sozinho ? "flex-col items-start lg:justify-center" : "items-end"}`}>
          <div>
            <p className="flex items-center gap-2.5 font-interface text-sm font-bold">
              {timeDoLider?.escudo && <Escudo time={timeDoLider} className="size-8" />}
              {lider.time}
            </p>
            <p className="inclinado mt-1 font-impacto text-[clamp(2rem,4.4vw,4rem)] uppercase leading-[1.12]">{lider.nome}</p>
          </div>
          <p className={`shrink-0 ${sozinho ? "text-left" : "text-right"}`}>
            <span className="numeros inclinado block font-impacto text-[clamp(4.25rem,10vw,9rem)] leading-[0.95] text-amarelo">{numero(lider.gols)}</span>
            <span className="font-interface text-sm font-bold uppercase">{medida}</span>
          </p>
    </div>
  );

  return (
    <div className="grid overflow-hidden bg-preto-2 lg:grid-cols-[1.35fr_1fr]">
      <div className={`relative isolate overflow-hidden ${sozinho ? "aspect-[4/3] lg:col-span-1" : "flex min-h-[23rem] items-end sm:min-h-[30rem]"}`} style={{ background: timeDoLider?.cor }}>
        {lider.foto ? (
          <Image src={larga(lider.foto)} alt={`${lider.nome}, ${lider.time}`} fill sizes="(min-width: 1024px) 55vw, 100vw" className={`-z-10 ${sozinho ? "object-contain" : "object-cover object-[50%_15%]"}`} />
        ) : (
          <Camisa time={timeDoLider} className="absolute! left-1/2 top-6 -z-10 w-[17rem] -translate-x-1/2 sm:w-[24rem]" />
        )}
        {!sozinho && (
          <>
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/25 to-transparent" />
            {legenda}
          </>
        )}
      </div>
      {sozinho && legenda}
      {demais.length > 0 && (
        <ol start={2} className="flex flex-col">
          {demais.map((a, i) => {
            const time = timePorNome(a.time);
            // Empate divide a posição.
            const lugar = competicao.artilharia.findIndex((x) => x.gols === a.gols) + 1;
            return (
              <li key={a.nome} className="relative isolate flex max-h-28 flex-1 items-center gap-4 border-b border-branco/12 px-5 py-3 last:border-0 sm:px-7">
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 -z-10 opacity-45"
                  style={{ width: `${(a.gols / lider.gols) * 100}%`, background: `linear-gradient(90deg, transparent, ${time?.cor ?? "#3a3a3a"})` }}
                />
                <span className="numeros w-5 font-impacto text-xl text-cinza">{lugar || i + 2}</span>
                <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-grafite">
                  {a.foto ? (
                    <Image src={endereco(a.foto)} alt="" fill sizes="4rem" className="object-cover object-top" />
                  ) : (
                    <Camisa time={time} className="absolute! inset-2" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="manchete block text-xl sm:text-2xl">{a.nome}</span>
                  <span className="block text-sm text-cinza">{a.time}</span>
                </span>
                <span className="numeros font-impacto text-4xl">{numero(a.gols)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
