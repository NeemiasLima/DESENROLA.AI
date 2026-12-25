/** Filtros em pílula, com o ativo em preto. */
export function Pilulas<T extends string>({ rotulo, opcoes, valor, aoMudar }: {
  rotulo: string;
  opcoes: { valor: T; nome: string }[];
  valor: T;
  aoMudar: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={rotulo} className="rolagem-x -mx-5 flex gap-2 px-5 sm:mx-0 sm:px-0">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={o.valor === valor}
          onClick={() => aoMudar(o.valor)}
          className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-preto/15 px-5 font-interface text-sm font-bold transition-colors hover:border-preto focus-visible:-outline-offset-2 aria-pressed:border-preto aria-pressed:bg-preto aria-pressed:text-branco"
        >
          {o.nome}
        </button>
      ))}
    </div>
  );
}
