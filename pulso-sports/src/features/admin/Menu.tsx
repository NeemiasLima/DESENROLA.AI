"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Menu({ itens }: { itens: { href: string; rotulo: string; aviso?: number }[] }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Painel" className="rolagem-x flex gap-1 lg:flex-col">
      {itens.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={(i.href === "/admin" ? caminho === i.href : caminho.startsWith(i.href)) ? "page" : undefined}
          className="flex min-h-11 shrink-0 items-center justify-between gap-3 px-4 font-interface text-sm font-bold text-branco/80 transition-colors hover:bg-grafite hover:text-branco focus-visible:-outline-offset-2 aria-[current]:bg-amarelo aria-[current]:text-preto"
        >
          {i.rotulo}
          {Boolean(i.aviso) && <span className="numeros bg-branco px-1.5 text-xs text-preto">{i.aviso}<span className="sr-only"> não lidas</span></span>}
        </Link>
      ))}
    </nav>
  );
}
