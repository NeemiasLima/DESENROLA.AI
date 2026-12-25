"use client";

type Props<T extends string> = {
  rotulo: string;
  opcoes: readonly T[];
  valor: T;
  aoMudar: (valor: T) => void;
  claro?: boolean;
  className?: string;
};

/** Abas de filtro: texto e uma linha embaixo da opção ativa. */
export function Abas<T extends string>({ rotulo, opcoes, valor, aoMudar, claro, className = "" }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className={`rolagem-x -mx-5 flex gap-6 border-b px-5 sm:mx-0 sm:px-0 ${claro ? "border-preto/15" : "border-branco/20"} ${className}`}
    >
      {opcoes.map((opcao) => (
        <button
          key={opcao}
          type="button"
          aria-pressed={opcao === valor}
          onClick={() => aoMudar(opcao)}
          className={`rotulo min-h-12 shrink-0 whitespace-nowrap border-b-[3px] border-transparent text-[0.9375rem] transition-colors focus-visible:-outline-offset-2 ${
            claro
              ? "text-cinza-escuro hover:text-preto aria-pressed:border-preto aria-pressed:text-preto"
              : "text-cinza hover:text-branco aria-pressed:border-amarelo aria-pressed:text-branco"
          }`}
        >
          {opcao}
        </button>
      ))}
    </div>
  );
}
