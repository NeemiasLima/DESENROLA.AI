/** Filtros em pílula, com o ativo em preto. */
export function Pilulas<T extends string>({ rotulo, opcoes, valor, aoMudar, escuro = false }: {
  rotulo: string;
  opcoes: { valor: T; nome: string }[];
  valor: T;
  aoMudar: (v: T) => void;
  escuro?: boolean;
}) {
  return (
    <div role="group" aria-label={rotulo} className="rolagem-x -mx-5 flex gap-2 px-5 sm:mx-0 sm:px-0">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={o.valor === valor}
          onClick={() => aoMudar(o.valor)}
          className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-5 font-interface text-sm font-bold transition-colors focus-visible:-outline-offset-2 ${
            escuro
              ? "border-branco/25 hover:border-branco aria-pressed:border-amarelo aria-pressed:bg-amarelo aria-pressed:text-preto"
              : "border-preto/15 hover:border-preto aria-pressed:border-preto aria-pressed:bg-preto aria-pressed:text-branco"
          }`}
        >
          {o.nome}
        </button>
      ))}
    </div>
  );
}
