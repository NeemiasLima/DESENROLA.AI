import { CorredorDoTempo } from "./CorredorDoTempo";
import { Elo } from "@/components/ui/Elo";
import type { Copa } from "./historia";
import { PodioEm3D } from "./PodioEm3D";

const TITULO = "titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!";

/** O corredor das Copas, o pódio de títulos e os recordes. Serve à feminina e à masculina. */
export function HistoriaDaCopa({ copa }: { copa: Copa }) {
  const ultima = copa.edicoes[copa.edicoes.length - 1].ano;
  return (
    <div id="historia" className="scroll-mt-16">
      <section aria-labelledby="titulo-historia" className="overflow-clip bg-preto pt-16">
        <div className="conteiner">
          <h2 id="titulo-historia" className="titulo-secao">A história da Copa {copa.feminina ? "feminina" : "masculina"}</h2>
          <p className="mt-3 max-w-[60ch] text-lg text-branco/85">
            {copa.chamada} Escolha um ano ou arraste a cena para andar pelo corredor.
          </p>
          <Elo href={copa.feminina ? "/competicoes/copa-2026#historia" : "/competicoes/copa-feminina-2027#historia"} className="mt-3 flex min-h-11 w-fit items-center font-bold underline underline-offset-4 hover:text-amarelo">
            Ver a história da Copa {copa.feminina ? "masculina" : "feminina"}
          </Elo>
        </div>
        <CorredorDoTempo copa={copa} />
      </section>

      <section aria-labelledby="titulo-podio" className="textura overflow-clip border-t border-branco/12">
        <div className="conteiner py-14">
          <h2 id="titulo-podio" className={TITULO}>Quem já levantou a taça</h2>
          <p className="mt-3 max-w-[60ch] text-branco/85">{copa.tacaAntiga ? "Quantas vezes cada seleção ergueu cada taça." : "A altura mostra quantas vezes cada seleção foi campeã."} Arraste para girar o pódio.</p>
          <PodioEm3D copa={copa} />
        </div>
      </section>

      <section aria-labelledby="titulo-recordes" className="chamada bg-amarelo text-preto">
        <div className="conteiner py-14">
          <h2 id="titulo-recordes" className={TITULO}>Recordes</h2>
          <dl className="mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {copa.recordes.map((r) => (
              <div key={r.numero} className="flex flex-col border-t-4 border-preto pt-3">
                <dt className="order-2 mt-2 max-w-[26ch] font-interface font-bold">{r.texto}</dt>
                <dd className="numeros inclinado whitespace-nowrap font-impacto text-[clamp(3.25rem,5.4vw,5rem)] leading-none">{r.numero}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-9 text-sm">
            Dados até a Copa de {ultima}. Fonte:{" "}
            <a href={copa.fonte} target="_blank" rel="noreferrer" className="underline underline-offset-4">Wikipédia em inglês</a>
          </p>
        </div>
      </section>
    </div>
  );
}
