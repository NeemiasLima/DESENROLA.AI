import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { IconeRede } from "@/components/ui/IconeRede";
import { Topo } from "@/components/ui/Topo";
import { publikkar, site } from "@/config/site";
import { Formulario } from "@/features/contato/Formulario";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a redação da Pulso Sports: pautas, correções, imprensa e parcerias.",
  alternates: { canonical: "/contato" },
};

export default function PaginaDeContato() {
  return (
    <>
      <Topo titulo="Contato" texto="Pauta, correção, imprensa ou parceria: escreva para a redação." imagem="/imagens/equipe/estudio.webp" />
      <div className="textura">
        <div className="conteiner grid gap-x-16 gap-y-12 py-12 lg:grid-cols-[1.5fr_1fr] lg:py-16">
          <Formulario />
          <aside className="grid content-start gap-8">
            <section>
              <h2 className="inclinado font-impacto text-2xl uppercase">Redação</h2>
              <a href={site.endereco.mapa} target="_blank" rel="noreferrer" className="mt-2 flex gap-2.5 hover:text-amarelo">
                <MapPin size={18} aria-hidden className="mt-1 shrink-0" />
                <span>
                  {site.endereco.linha1}
                  <br />
                  {site.endereco.linha2}, CEP {site.endereco.cep}
                </span>
              </a>
              <p className="mt-2 text-sm text-cinza">Endereço de referência de uma empresa fictícia.</p>
            </section>
            {site.redes.length > 0 && (
              <section>
                <h2 className="inclinado font-impacto text-2xl uppercase">Redes</h2>
                <ul className="mt-2 flex flex-wrap gap-5">
                  {site.redes.map((r) => (
                    <li key={r.nome}><a href={r.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center hover:text-amarelo">{r.nome}</a></li>
                  ))}
                </ul>
              </section>
            )}
            <section className="border-t border-branco/15 pt-7">
              <h2 className="inclinado font-impacto text-2xl uppercase">Quer um site assim?</h2>
              <p className="mt-2 text-branco/85">Este projeto é da {publikkar.nome}.</p>
              <p className="mt-2">
                <a href={publikkar.telefone.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amarelo">WhatsApp {publikkar.telefone.rotulo}</a>
                <br />
                <a href={`mailto:${publikkar.email}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amarelo">{publikkar.email}</a>
              </p>
              <ul className="mt-3 flex gap-2">
                {publikkar.redes.map((r) => (
                  <li key={r.nome}>
                    <a href={r.url} target="_blank" rel="noreferrer" aria-label={`${r.nome} da ${publikkar.nome}`} className="grid size-12 place-items-center bg-grafite transition-colors hover:bg-amarelo hover:text-preto">
                      <IconeRede nome={r.nome} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
