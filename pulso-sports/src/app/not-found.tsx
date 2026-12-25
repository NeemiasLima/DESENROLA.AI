import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main className="conteiner flex min-h-svh flex-col justify-center py-24">
      <h1 className="titulo-secao">Bola fora</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-cinza">Esta página não existe ou mudou de endereço.</p>
      <Link href="/" className="corte rotulo ml-1 mt-8 flex h-12 w-fit items-center px-7 font-bold text-preto">
        Voltar ao início
      </Link>
    </main>
  );
}
