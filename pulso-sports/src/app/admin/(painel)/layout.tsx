import Link from "next/link";
import { Logo } from "@/components/marca/Logo";
import { sair } from "@/features/admin/acoes";
import { Menu } from "@/features/admin/Menu";
import { RECURSOS } from "@/features/admin/recursos";
import { exigirBanco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export default async function LayoutDoPainel({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();
  const [{ novas }] = await exigirBanco()<{ novas: number }[]>`select count(*)::int as novas from mensagens where not lida`;
  const itens = [
    { href: "/admin", rotulo: "Início" },
    { href: "/admin/destaques", rotulo: "Destaques" },
    ...RECURSOS.map((r) => ({ href: `/admin/${r.id}`, rotulo: r.nome })),
    { href: "/admin/mensagens", rotulo: "Mensagens", aviso: novas },
  ];
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] max-lg:grid-rows-[auto_1fr] bg-preto lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-branco/12 bg-preto-2 max-lg:border-b lg:border-r">
        <div className="flex flex-col gap-4 p-4 lg:sticky lg:top-0 lg:h-dvh lg:gap-6 lg:p-5">
          <div className="flex items-center justify-between">
            <Link href="/admin"><Logo /><span className="sr-only">Início do painel</span></Link>
            <form action={sair} className="lg:hidden"><button type="submit" className="min-h-11 px-2 text-sm underline underline-offset-4">Sair</button></form>
          </div>
          <Menu itens={itens} />
          <div className="mt-auto text-sm max-lg:hidden">
            <p className="font-bold">{usuario.nome}</p>
            <p className="text-cinza">{usuario.papel === "admin" ? "Administrador" : "Editor"}</p>
            <div className="mt-2 flex gap-5">
              <a href="/" target="_blank" className="flex min-h-11 items-center underline underline-offset-4 hover:text-amarelo">Ver o site</a>
              <form action={sair}><button type="submit" className="min-h-11 underline underline-offset-4 hover:text-amarelo">Sair</button></form>
            </div>
          </div>
        </div>
      </aside>
      <main className="px-4 py-6 sm:px-8 lg:py-9">{children}</main>
    </div>
  );
}
