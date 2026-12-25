import { Elo } from "@/components/ui/Elo";
import { CartaoDeNoticia } from "./CartaoDeNoticia";
import type { Noticia } from "./tipos";

/** Bloco da página inicial: a manchete, duas ao lado e três embaixo. */
export function Noticias({ noticias }: { noticias: Noticia[] }) {
  const [principal, ...demais] = [...noticias].sort((a, b) => (a.destaque ?? 9) - (b.destaque ?? 9));
  if (!principal) return null;
  return (
    <section aria-labelledby="titulo-noticias" className="textura">
      <div className="secao conteiner">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-noticias" className="titulo-secao">Notícias</h2>
          <Elo href="/noticias" className="botao botao-escuro mb-2">Todas as notícias</Elo>
        </div>
        <div className="mt-7 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <CartaoDeNoticia noticia={principal} grande className="surge sm:col-span-2 lg:row-span-2" />
          {demais.slice(0, 5).map((n) => (
            <CartaoDeNoticia key={n.slug} noticia={n} className="surge" />
          ))}
        </div>
      </div>
    </section>
  );
}
