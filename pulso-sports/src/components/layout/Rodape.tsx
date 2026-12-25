import Image from "next/image";
import { Globe, Mail, MapPin, MessageCircle } from "lucide-react";
import { Elo } from "@/components/ui/Elo";
import { IconeRede } from "@/components/ui/IconeRede";
import { Logo } from "@/components/marca/Logo";
import { LinhaPulso } from "@/components/marca/LinhaPulso";
import { navegacao, navegacaoInstitucional } from "@/config/navegacao";
import { publikkar, site } from "@/config/site";

const link = "inline-flex min-h-11 items-center gap-2.5 text-branco/85 transition-colors hover:text-amarelo";

export function Rodape() {
  return (
    <footer className="textura bg-preto">
      <div className="conteiner pb-14 pt-20">
        <div className="grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo className="origin-left scale-125" />
            <p className="inclinado mt-8 font-impacto text-3xl uppercase leading-tight">{site.assinatura}</p>
            {site.redes.length > 0 && (
              <ul className="mt-4 flex gap-6">
                {site.redes.map((r) => (
                  <li key={r.nome}>
                    <a href={r.url} target="_blank" rel="noreferrer" className={link}>
                      {r.nome}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav aria-label="Rodapé">
            <h2 className="rotulo text-cinza">Navegue</h2>
            <ul className="mt-2 grid grid-cols-2">
              {[...navegacao, ...navegacaoInstitucional].map((n) => (
                <li key={n.href}>
                  <Elo href={n.href} className={link}>
                    {n.rotulo}
                  </Elo>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="rotulo text-cinza">Redação</h2>
            <a href={site.endereco.mapa} target="_blank" rel="noreferrer" className="mt-3 flex gap-2.5 text-branco/85 transition-colors hover:text-amarelo">
              <MapPin size={18} aria-hidden className="mt-1 shrink-0" />
              <span>
                {site.endereco.linha1}
                <br />
                {site.endereco.linha2}
                <br />
                CEP {site.endereco.cep}
              </span>
            </a>
            <p className="mt-3 max-w-[38ch] text-sm text-cinza">
              Endereço de referência. A Pulso Sports é fictícia e não tem vínculo com o edifício.
            </p>
          </div>
        </div>
      </div>

      <LinhaPulso espessura={2} className="h-16 w-full" />

      <div className="conteiner py-12">
        <section aria-labelledby="titulo-publikkar" className="grid items-center gap-x-10 gap-y-8 lg:grid-cols-[auto_1fr_auto]">
          <a href={publikkar.site} target="_blank" rel="noreferrer" className="group flex items-center gap-5">
            <Image src="/imagens/marca/publikkar.webp" alt="" width={84} height={84} className="transition-transform duration-500 ease-suave group-hover:-translate-y-1" />
            <span>
              <span className="block text-sm text-cinza">Site criado pela</span>
              <span id="titulo-publikkar" className="manchete block text-3xl transition-colors group-hover:text-amarelo">
                {publikkar.nome}
              </span>
              <span className="block text-sm text-cinza">{publikkar.descricao}</span>
            </span>
          </a>
          <ul className="grid gap-x-8 text-[0.9375rem] sm:grid-cols-2 lg:justify-self-center">
            <li>
              <a href={publikkar.mapa} target="_blank" rel="noreferrer" className={`${link} py-1`}>
                <MapPin size={18} aria-hidden className="shrink-0" />
                <span>{publikkar.endereco.join(", ")}</span>
              </a>
            </li>
            <li>
              <a href={publikkar.telefone.url} target="_blank" rel="noreferrer" className={link}>
                <MessageCircle size={18} aria-hidden className="shrink-0" /> WhatsApp {publikkar.telefone.rotulo}
              </a>
            </li>
            <li>
              <a href={`mailto:${publikkar.email}`} className={link}>
                <Mail size={18} aria-hidden className="shrink-0" /> {publikkar.email}
              </a>
            </li>
            <li>
              <a href={publikkar.site} target="_blank" rel="noreferrer" className={link}>
                <Globe size={18} aria-hidden className="shrink-0" /> agenciapublikkar.com.br
              </a>
            </li>
          </ul>
          <ul className="flex gap-2">
            {publikkar.redes.map((r) => (
              <li key={r.nome}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${r.nome} da ${publikkar.nome}`}
                  className="grid size-12 place-items-center bg-grafite transition-colors hover:bg-amarelo hover:text-preto"
                >
                  <IconeRede nome={r.nome} />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-12 max-w-[92ch] border-t border-branco/12 pt-6 text-sm leading-relaxed text-cinza">
          Notícias, tabela de jogos e classificações são reais, com as fontes indicadas. A Pulso Sports é uma empresa
          fictícia: apresentadores e grade são criações do projeto, e os retratos da equipe e a
          ilustração do Rio foram feitos com IA. As demais fotos são reais. Veja os <Elo href="/creditos" className="underline underline-offset-2 hover:text-branco">créditos das fotos</Elo>.
        </p>
      </div>
    </footer>
  );
}
