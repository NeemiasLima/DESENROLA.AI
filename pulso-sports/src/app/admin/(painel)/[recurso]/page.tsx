import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarItens, paraLer, POR_PAGINA } from "@/features/admin/dados";
import { acharRecurso } from "@/features/admin/recursos";
import { exigirUsuario } from "@/lib/sessao";

type Props = { params: Promise<{ recurso: string }>; searchParams: Promise<{ q?: string; p?: string; aviso?: string }> };

const AVISOS: Record<string, string> = { salvo: "Salvo. O site já foi atualizado.", excluido: "Excluído. O site já foi atualizado." };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: acharRecurso((await params).recurso)?.nome };
}

export default async function ListaDoPainel({ params, searchParams }: Props) {
  await exigirUsuario();
  const recurso = acharRecurso((await params).recurso);
  if (!recurso) notFound();
  const { q, p, aviso } = await searchParams;
  const busca = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const pagina = Math.min(Math.max(1, Math.floor(Number(p)) || 1), 10_000);
  const { itens, total } = await listarItens(recurso, busca, pagina);
  const campo = (nome: string) => recurso.campos.find((c) => c.nome === nome);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const ir = (n: number) => `/admin/${recurso.id}?${new URLSearchParams({ ...(busca && { q: busca }), p: String(n) })}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="inclinado font-impacto text-4xl uppercase">{recurso.nome}</h1>
        <Link href={`/admin/${recurso.id}/novo`} className="botao">Adicionar {recurso.singular}</Link>
      </div>
      {aviso && AVISOS[aviso] && <p role="status" className="mt-5 bg-amarelo px-4 py-3 font-bold text-preto">{AVISOS[aviso]}</p>}
      <form className="mt-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={busca} aria-label={`Buscar em ${recurso.nome}`} placeholder="Buscar" className="h-12 w-full border border-branco/25 bg-preto px-3.5 outline-none focus:border-amarelo" />
        <button type="submit" className="botao botao-escuro">Buscar</button>
      </form>
      {itens.length === 0 ? (
        <p className="py-12 text-cinza">{busca ? `Nada encontrado para "${busca}".` : "Nada cadastrado ainda."}</p>
      ) : (
        <div className="rolagem-x mt-5">
          <table className="w-full min-w-[40rem] text-left text-[0.9375rem]">
            <thead>
              <tr className="border-b border-branco/30 text-sm text-cinza">
                {[recurso.titulo, ...recurso.colunas].map((c) => <th key={c} className="py-2.5 pr-5 font-medium">{campo(c)?.rotulo}</th>)}
              </tr>
            </thead>
            <tbody>
              {itens.map((i) => (
                <tr key={i.id} className="relative border-b border-branco/12 hover:bg-preto-2">
                  <th scope="row" className="py-3.5 pr-5 font-bold">
                    <Link href={`/admin/${recurso.id}/${i.id}`} className="after:absolute after:inset-0 hover:text-amarelo">{paraLer(campo(recurso.titulo), i[recurso.titulo])}</Link>
                  </th>
                  {recurso.colunas.map((c) => <td key={c} className="numeros py-3.5 pr-5 text-branco/85">{paraLer(campo(c), i[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paginas > 1 && (
        <nav aria-label="Páginas" className="mt-6 flex items-center gap-4">
          {pagina > 1 && <Link href={ir(pagina - 1)} className="botao botao-escuro">Anterior</Link>}
          <span className="text-sm text-cinza">Página {pagina} de {paginas}</span>
          {pagina < paginas && <Link href={ir(pagina + 1)} className="botao botao-escuro">Próxima</Link>}
        </nav>
      )}
    </>
  );
}
