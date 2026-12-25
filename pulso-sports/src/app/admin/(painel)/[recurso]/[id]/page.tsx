import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obterItem, opcoesDe, paraCampo } from "@/features/admin/dados";
import { Editor } from "@/features/admin/Editor";
import { acharRecurso } from "@/features/admin/recursos";
import { TIMES } from "@/features/jogos/times";
import { exigirUsuario } from "@/lib/sessao";
import { hojeEmBrasilia } from "@/lib/tempo";

type Props = { params: Promise<{ recurso: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { recurso, id } = await params;
  return { title: `${id === "novo" ? "Adicionar" : "Editar"} ${acharRecurso(recurso)?.singular ?? ""}` };
}

export default async function PaginaDoEditor({ params }: Props) {
  const usuario = await exigirUsuario();
  const { recurso: recursoId, id } = await params;
  const recurso = acharRecurso(recursoId);
  if (!recurso) notFound();
  const novo = id === "novo";
  const item = novo ? undefined : await obterItem(recurso, id);
  if (!novo && !item) notFound();

  const hoje = hojeEmBrasilia();
  const valores = Object.fromEntries(
    recurso.campos.map((c) => [
      c.nome,
      item ? paraCampo(c, item[c.nome]) : c.tipo === "data" && !c.opcional ? hoje : c.nome === "ordem" ? "0" : "",
    ]),
  );
  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${recurso.id}`} className="text-sm text-cinza underline underline-offset-4 hover:text-branco">Voltar para {recurso.nome}</Link>
      <h1 className="inclinado mt-3 font-impacto text-4xl uppercase">{novo ? "Adicionar" : "Editar"} {recurso.singular}</h1>
      <Editor
        recurso={recurso}
        id={novo ? null : id}
        valores={valores}
        opcoes={await opcoesDe(recurso)}
        times={recurso.campos.some((c) => c.sugerirTimes) ? Object.keys(TIMES) : []}
        podeExcluir={!novo && usuario.papel === "admin"}
      />
    </div>
  );
}
