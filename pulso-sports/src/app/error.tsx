"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="conteiner flex min-h-svh flex-col justify-center py-24">
      <h1 className="titulo-secao">Erro ao carregar</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-cinza">Tente de novo em instantes.</p>
      <button type="button" onClick={reset} className="botao mt-8 w-fit">
        Tentar de novo
      </button>
    </main>
  );
}
