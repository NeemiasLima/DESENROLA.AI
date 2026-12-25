import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="conteiner flex min-h-svh flex-col justify-center py-24">
      <h1 className="titulo-secao">Página não encontrada</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-cinza">O endereço pode ter mudado.</p>
      <Link href="/" className="botao mt-8 w-fit">
        Voltar ao início
      </Link>
    </main>
  );
}
