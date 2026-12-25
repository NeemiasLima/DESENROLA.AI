import { CorredorDoTempo } from "./CorredorDoTempo";
import { GaleriaDeCampeas } from "./GaleriaDeCampeas";
import { RECORDES } from "./historia";
import { PodioEm3D } from "./PodioEm3D";

const TITULO = "titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!";

/** De 1991 a 2027: o corredor das Copas, o pódio de títulos e as craques. */
export function HistoriaDaCopa() {
  return (
    <div id="historia" className="scroll-mt-16">
      <section aria-labelledby="titulo-historia" className="overflow-clip bg-preto pt-16">
        <div className="conteiner">
          <h2 id="titulo-historia" className="titulo-secao">A história das Copas</h2>
          <p className="mt-3 max-w-[60ch] text-lg text-branco/85">
            Nove edições, cinco campeãs. Escolha um ano ou arraste a cena para andar pelo corredor.
          </p>
        </div>
        <CorredorDoTempo />
      </section>

      <section aria-labelledby="titulo-podio" className="textura overflow-clip border-t border-branco/12">
        <div className="conteiner py-14">
          <h2 id="titulo-podio" className={TITULO}>Quem já levantou a taça</h2>
          <p className="mt-3 max-w-[60ch] text-branco/85">Uma taça para cada título. Arraste para girar o pódio.</p>
          <PodioEm3D />
        </div>
      </section>

      <section aria-labelledby="titulo-galeria" className="claro emenda bg-branco text-preto">
        <div className="conteiner py-14">
          <h2 id="titulo-galeria" className={TITULO}>Galeria de campeãs</h2>
          <p className="mt-3 max-w-[60ch] text-cinza-escuro">Um nome para cada título. O ano da foto aparece quando ela é de outra época.</p>
          <GaleriaDeCampeas />
        </div>
      </section>

      <section aria-labelledby="titulo-recordes" className="chamada bg-amarelo text-preto">
        <div className="conteiner py-14">
          <h2 id="titulo-recordes" className={TITULO}>Recordes</h2>
          <dl className="mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {RECORDES.map((r) => (
              <div key={r.numero} className="flex flex-col border-t-4 border-preto pt-3">
                <dt className="order-2 mt-2 max-w-[26ch] font-interface font-bold">{r.texto}</dt>
                <dd className="numeros inclinado whitespace-nowrap font-impacto text-[clamp(3.25rem,5.4vw,5rem)] leading-none">{r.numero}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-9 text-sm">
            Dados até a Copa de 2023. Fonte:{" "}
            <a href="https://en.wikipedia.org/wiki/FIFA_Women%27s_World_Cup" target="_blank" rel="noreferrer" className="underline underline-offset-4">Wikipédia em inglês</a>
          </p>
        </div>
      </section>
    </div>
  );
}
