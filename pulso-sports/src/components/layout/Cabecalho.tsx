"use client";

import { Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/marca/Logo";
import { Elo, endereco } from "@/components/ui/Elo";
import { navegacao, navegacaoInstitucional } from "@/config/navegacao";
import { site } from "@/config/site";
import { Busca, type ItemDeBusca } from "./Busca";

export function Cabecalho({ indice }: { indice: ItemDeBusca[] }) {
  const caminho = usePathname();
  const [rolou, setRolou] = useState(false);
  const [menu, setMenu] = useState(false);
  const [busca, setBusca] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu(false);
        setBusca(true);
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menu]);

  const atual = (href: string) =>
    caminho === href || caminho.startsWith(`${href}/`) || caminho.endsWith(endereco(href)) ? "page" : undefined;

  return (
    <>
      <a href="#conteudo" className="rotulo fixed left-4 top-3 z-[60] -translate-y-20 bg-amarelo px-4 py-3 text-preto focus:translate-y-0">
        Ir para o conteúdo
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          rolou || menu ? "bg-preto" : "bg-linear-to-b from-preto/85 to-transparent"
        }`}
      >
        <div className="conteiner flex h-[4.5rem] items-center justify-between gap-6">
          <Elo href="/" onClick={() => setMenu(false)}>
            <Logo />
            <span className="sr-only">Página inicial</span>
          </Elo>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex">
              {navegacao.map(({ rotulo, href }) => (
                <li key={href}>
                  <Elo
                    href={href}
                    aria-current={atual(href)}
                    className="group flex h-[4.5rem] items-center border-b-4 border-transparent px-4 font-interface text-[0.8125rem] font-extrabold uppercase tracking-wide transition-colors hover:border-branco/40 aria-[current]:border-amarelo"
                  >
                    {rotulo}
                  </Elo>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBusca(true)}
              aria-label="Buscar (Ctrl + K)"
              className="grid size-11 place-items-center transition-colors hover:text-amarelo"
            >
              <Search size={21} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-controls="menu-movel"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              className="grid size-11 place-items-center lg:hidden"
            >
              {menu ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movel"
        inert={!menu}
        className={`textura fixed inset-0 z-40 flex flex-col overflow-y-auto bg-preto px-5 pb-10 pt-24 transition-[transform,visibility] duration-500 ease-corte lg:hidden ${
          menu ? "visible" : "invisible -translate-y-full"
        }`}
      >
        <nav aria-label="Menu">
          <ul>
            {navegacao.map(({ rotulo, href }) => (
              <li key={href} className="border-b border-branco/12">
                <Elo
                  href={href}
                  aria-current={atual(href)}
                  onClick={() => setMenu(false)}
                  className="inclinado block py-2 font-impacto text-[clamp(2rem,10vw,3.1rem)] uppercase leading-[1.18] active:text-amarelo aria-[current]:text-amarelo"
                >
                  {rotulo}
                </Elo>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex gap-6">
            {navegacaoInstitucional.map(({ rotulo, href }) => (
              <li key={href}>
                <Elo href={href} onClick={() => setMenu(false)} className="rotulo flex min-h-11 items-center">
                  {rotulo}
                </Elo>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-auto pt-8 text-cinza">{site.assinatura}</p>
      </div>

      <Busca aberta={busca} aoFechar={() => setBusca(false)} indice={indice} />
    </>
  );
}
