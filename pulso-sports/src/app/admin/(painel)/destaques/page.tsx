import { FormularioDeDestaques } from "@/features/admin/FormularioDeDestaques";
import { exigirBanco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Destaques" };

export default async function PaginaDeDestaques() {
  await exigirUsuario();
  const noticias = await exigirBanco()<{ id: number; titulo: string; destaque: number | null }[]>`
    select id, titulo, destaque from noticias where publicado order by data desc, id desc limit 100`;
  return (
    <div className="max-w-3xl">
      <h1 className="inclinado font-impacto text-4xl uppercase">Destaques</h1>
      <p className="mt-2 text-branco/85">As três primeiras notícias da página inicial. Posição vazia é preenchida pela mais recente.</p>
      <FormularioDeDestaques noticias={noticias} />
    </div>
  );
}
