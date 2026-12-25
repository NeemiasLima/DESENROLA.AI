"use client";

type Props<T extends string> = {
  rotulo: string;
  opcoes: readonly T[];
  valor: T;
  aoMudar: (valor: T) => void;
  claro?: boolean;
};

/** Grupo de filtros. O botão ativo é anunciado por aria-pressed. */
export function Filtros<T extends string>({ rotulo, opcoes, valor, aoMudar, claro }: Props<T>) {
  return (
    <div role="group" aria-label={rotulo} className="rolagem-x -mx-5 flex gap-1 px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-1">
      {opcoes.map((opcao) => {
        const ativo = opcao === valor;
        const cor = ativo
          ? claro
            ? "text-branco"
            : "text-preto"
          : claro
            ? "text-preto hover:text-cinza-escuro"
            : "text-cinza hover:text-branco";
        return (
          <button
            key={opcao}
            type="button"
            aria-pressed={ativo}
            onClick={() => aoMudar(opcao)}
            style={{ "--fundo-corte": ativo ? (claro ? "var(--color-preto)" : "var(--color-amarelo)") : "transparent" } as React.CSSProperties}
            className={`corte rotulo min-h-11 shrink-0 whitespace-nowrap px-4 transition-colors ${cor}`}
          >
            {opcao}
          </button>
        );
      })}
    </div>
  );
}
