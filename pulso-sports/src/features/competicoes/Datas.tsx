import type { Agenda } from "./datas";

/** Datas marcadas sem confronto definido: mata-mata, corridas e a próxima temporada. */
export function Datas({ agenda }: { agenda: Agenda }) {
  return (
    <section aria-labelledby="titulo-datas">
      <h2 id="titulo-datas" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">{agenda.titulo}</h2>
      <ul className="mt-6 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {agenda.datas.map((d) => (
          <li key={d.quando + d.nome} className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-x-4 border-t border-branco/20 py-3.5">
            <span className="numeros font-impacto text-xl leading-tight text-amarelo">{d.quando}</span>
            <span>
              <span className="block font-interface font-extrabold">{d.nome}</span>
              {d.detalhe && <span className="mt-0.5 block text-sm text-cinza">{d.detalhe}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-cinza">
        Fonte: <a href={agenda.fonte.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-amarelo">{agenda.fonte.nome}</a>
      </p>
    </section>
  );
}
