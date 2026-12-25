import { excluirMensagem, marcarMensagem } from "@/features/admin/acoes";
import { exigirBanco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Mensagens" };

type Mensagem = { id: number; nome: string; email: string; assunto: string; mensagem: string; lida: boolean; criado_em: Date };

export default async function PaginaDeMensagens() {
  const usuario = await exigirUsuario();
  const mensagens = await exigirBanco()<Mensagem[]>`select * from mensagens order by lida, criado_em desc limit 100`;
  return (
    <div className="max-w-3xl">
      <h1 className="inclinado font-impacto text-4xl uppercase">Mensagens</h1>
      {mensagens.length === 0 && <p className="py-10 text-cinza">Nenhuma mensagem recebida ainda.</p>}
      <ul className="mt-6 grid gap-3">
        {mensagens.map((m) => (
          <li key={m.id} className={`border-l-4 bg-preto-2 p-5 ${m.lida ? "border-branco/15" : "border-amarelo"}`}>
            <h2 className="manchete text-2xl">{m.assunto}</h2>
            <p className="mt-1 text-sm text-cinza">
              {m.nome}, <a href={`mailto:${m.email}`} className="underline underline-offset-2 hover:text-branco">{m.email}</a>,{" "}
              {m.criado_em.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}
            </p>
            <p className="mt-3 whitespace-pre-line break-words">{m.mensagem}</p>
            <div className="mt-3 flex gap-6 text-sm">
              <form action={marcarMensagem}>
                <input type="hidden" name="id" value={m.id} />
                <button type="submit" className="min-h-11 underline underline-offset-4 hover:text-amarelo">{m.lida ? "Marcar como não lida" : "Marcar como lida"}</button>
              </form>
              {usuario.papel === "admin" && (
                <form action={async () => { "use server"; await excluirMensagem(String(m.id)); }}>
                  <button type="submit" className="min-h-11 underline underline-offset-4 hover:text-[#ff8f8f]">Excluir</button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
