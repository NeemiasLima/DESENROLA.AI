import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/marca/Logo";
import { FOTOS } from "@/config/fotos";

export const metadata: Metadata = {
  title: "Créditos das fotos",
  description: "Autores e licenças das fotos usadas no site.",
  alternates: { canonical: "/creditos" },
};

export default function PaginaDeCreditos() {
  return (
    <main className="conteiner pb-20 pt-6">
      <Link href="/" className="inline-block">
        <Logo />
        <span className="sr-only">Voltar ao início</span>
      </Link>
      <h1 className="titulo-secao mt-12">Créditos das fotos</h1>
      <p className="mt-3 max-w-[64ch] text-cinza">
        Fotos do Wikimedia Commons, recortadas e redimensionadas para o site. Cada uma mantém a licença original.
      </p>
      <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
        {Object.values(FOTOS).map((f) => (
          <li key={f.url} className="border-t border-branco/15 py-4">
            <a href={f.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-amarelo">
              {f.titulo}
            </a>
            <span className="block text-sm text-cinza">
              {f.autor}, {f.licenca}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
