"use client";

import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/marca/Logo";
import { navegacao, site } from "@/config/site";
import type { Competicao } from "@/features/competicoes/tipos";
import type { Profissional } from "@/features/equipe/tipos";
import type { Noticia } from "@/features/noticias/tipos";
import { Busca } from "./Busca";

type Props = { noticias: Noticia[]; equipe: Profissional[]; competicoes: Competicao[] };

export function Cabecalho(dados: Props) {
  const [rolou, setRolou] = useState(false);
  const [menu, setMenu] = useState(false);
  const [busca, setBusca] = useState(false);
  const [secao, setSecao] = useState("");

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });

    const observador = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (e.isIntersecting) setSecao(e.target.id);
          else setSecao((atual) => (atual === e.target.id ? "" : atual));
        }),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    navegacao.forEach(({ ancora }) => {
      const alvo = document.getElementById(ancora);
      if (alvo) observador.observe(alvo);
    });
    return () => {
      window.removeEventListener("scroll", aoRolar);
      observador.disconnect();
    };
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

  return (
    <>
      <a href="#conteudo" className="rotulo fixed left-4 top-3 z-[60] -translate-y-20 bg-amarelo px-4 py-3 text-preto focus:translate-y-0">
        Ir para o conteúdo
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          rolou || menu ? "bg-preto" : "bg-linear-to-b from-preto/80 to-transparent"
        }`}
      >
        <div className="conteiner flex h-[4.5rem] items-center justify-between gap-6">
          <a href="#topo" onClick={() => setMenu(false)}>
            <Logo />
            <span className="sr-only">Voltar ao início</span>
          </a>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex">
              {navegacao.map(({ rotulo, ancora }) => (
                <li key={ancora}>
                  <a
                    href={`#${ancora}`}
                    aria-current={secao === ancora ? "true" : undefined}
                    className="rotulo relative flex h-11 items-center px-3.5 text-branco/85 transition-colors after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-amarelo after:transition-transform after:duration-300 hover:text-branco hover:after:scale-x-100 aria-[current]:text-branco aria-[current]:after:scale-x-100"
                  >
                    {rotulo}
                  </a>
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
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto bg-preto px-5 pb-10 pt-24 transition-[transform,visibility] duration-500 ease-corte lg:hidden ${
          menu ? "visible" : "invisible -translate-y-full"
        }`}
      >
        <nav aria-label="Menu">
          <ul>
            {navegacao.map(({ rotulo, ancora }) => (
              <li key={ancora} className="border-b border-branco/12">
                <a
                  href={`#${ancora}`}
                  onClick={() => setMenu(false)}
                  className="block py-2.5 font-impacto text-[clamp(2.2rem,11vw,3.4rem)] uppercase leading-[1.15] active:text-amarelo"
                >
                  {rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-auto pt-10 text-cinza">{site.assinatura}</p>
      </div>

      <Busca aberta={busca} aoFechar={() => setBusca(false)} {...dados} />
    </>
  );
}
