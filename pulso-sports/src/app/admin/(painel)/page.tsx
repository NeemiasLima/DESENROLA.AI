import Link from "next/link";
import { exigirBanco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export default async function InicioDoPainel() {
  const usuario = await exigirUsuario();
  const sql = exigirBanco();
  const [semPlacar, rascunhos, mensagens] = await Promise.all([
    sql<{ id: number; casa: string; fora: string; competicao: string }[]>`
      select id, casa, fora, competicao from jogos
      where placar_casa is null and inicio < now() - interval '100 minutes' order by inicio desc limit 8`,
    sql<{ id: number; titulo: string }[]>`select id, titulo from noticias where not publicado order by atualizado_em desc limit 8`,
    sql<{ id: number; nome: string; assunto: string }[]>`select id, nome, assunto from mensagens where not lida order by criado_em desc limit 8`,
  ]);
  const blocos = [
    { titulo: "Jogos sem resultado", vazio: "Todos os placares estão em dia.", itens: semPlacar.map((j) => ({ id: j.id, texto: `${j.casa} x ${j.fora}`, extra: j.competicao, href: `/admin/jogos/${j.id}` })) },
    { titulo: "Rascunhos", vazio: "Nenhuma notícia em rascunho.", itens: rascunhos.map((n) => ({ id: n.id, texto: n.titulo, extra: "", href: `/admin/noticias/${n.id}` })) },
    { titulo: "Mensagens novas", vazio: "Nenhuma mensagem nova.", itens: mensagens.map((m) => ({ id: m.id, texto: m.assunto, extra: m.nome, href: "/admin/mensagens" })) },
  ];
  return (
    <>
      <h1 className="inclinado font-impacto text-4xl uppercase">Olá, {usuario.nome.split(" ")[0]}</h1>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <Link href="/admin/noticias/novo" className="botao">Escrever notícia</Link>
        <Link href="/admin/jogos/novo" className="botao botao-escuro">Cadastrar jogo</Link>
        <Link href="/admin/destaques" className="botao botao-escuro">Mudar destaques</Link>
      </div>
      <div className="mt-9 grid gap-x-8 gap-y-10 xl:grid-cols-3">
        {blocos.map((b) => (
          <section key={b.titulo}>
            <h2 className="manchete border-b-2 border-amarelo pb-2 text-2xl">{b.titulo}</h2>
            {b.itens.length === 0 && <p className="py-4 text-cinza">{b.vazio}</p>}
            <ul>
              {b.itens.map((i) => (
                <li key={i.id} className="border-b border-branco/12">
                  <Link href={i.href} className="block py-3 hover:text-amarelo">
                    {i.texto}
                    {i.extra && <span className="block text-sm text-cinza">{i.extra}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
