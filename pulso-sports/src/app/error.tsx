"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="conteiner flex min-h-svh flex-col justify-center py-24">
      <h1 className="titulo-secao">Saímos do ar</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-cinza">Algo falhou ao carregar a página. Tente de novo em instantes.</p>
      <button type="button" onClick={reset} className="corte rotulo ml-1 mt-8 flex h-12 w-fit items-center px-7 font-bold text-preto">
        Tentar de novo
      </button>
    </main>
  );
}
