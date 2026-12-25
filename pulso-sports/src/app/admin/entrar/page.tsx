import { redirect } from "next/navigation";
import { Logo } from "@/components/marca/Logo";
import { FormularioDeEntrada } from "@/features/admin/FormularioDeEntrada";
import { sql } from "@/lib/banco";
import { usuarioAtual } from "@/lib/sessao";

export const metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

export default async function PaginaDeEntrada() {
  if (await usuarioAtual()) redirect("/admin");
  return (
    <main className="textura grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-md">
        <Logo />
        <h1 className="inclinado mt-8 font-impacto text-4xl uppercase">Painel da redação</h1>
        {sql ? (
          <FormularioDeEntrada />
        ) : (
          <div className="mt-6 border-l-4 border-amarelo bg-preto-2 p-5">
            <p>O painel precisa de um banco de dados. O site público já funciona sem ele.</p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-branco/85">
              <li>Crie um projeto no Supabase, ou use outro Postgres.</li>
              <li>Coloque o endereço em <code>DATABASE_URL</code>, no arquivo <code>.env.local</code>.</li>
              <li>Rode <code>npm run banco</code> para criar as tabelas com o conteúdo atual.</li>
              <li>Rode <code>npm run admin</code> para criar seu acesso e reinicie o site.</li>
            </ol>
          </div>
        )}
      </div>
    </main>
  );
}
