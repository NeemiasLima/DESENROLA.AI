import { Escudo } from "@/features/jogos/Escudo";
import { timePorNome } from "@/features/jogos/escudos";
import { dataCurta } from "@/lib/tempo";
import type { Competicao } from "./tipos";

/** Classificação com escudos e uma barra proporcional aos pontos do líder. */
export function Tabela({ competicao }: { competicao: Competicao }) {
  const { tabela, atualizada, fonte } = competicao;
  if (!tabela) return <p className="text-cinza">A classificação aparece aqui quando a competição começar.</p>;
  const maior = Number(tabela.linhas[0]?.valor) || 0;

  return (
    <div className="flex h-full flex-col">
      <table className="w-full text-left">
        <caption className="pb-3 text-left text-sm text-cinza">{tabela.titulo}</caption>
        <thead className="sr-only">
          <tr>
            <th>Posição</th>
            <th>Nome</th>
            <th>{tabela.unidade === "pts" ? "Pontos" : "Campanha"}</th>
          </tr>
        </thead>
        <tbody>
          {tabela.linhas.map((l, i) => {
            const time = timePorNome(l.nome);
            const parte = maior ? ((Number(l.valor) || 0) / maior) * 100 : 0;
            return (
              <tr key={l.nome} className="border-t border-branco/15">
                <td className={`numeros w-11 py-3 font-impacto text-2xl ${i === 0 ? "text-amarelo" : "text-cinza"}`}>{i + 1}</td>
                <td className="py-3">
                  <span className="flex items-center gap-3.5">
                    {time && <Escudo time={time} className="size-10" />}
                    <span className="min-w-0 flex-1">
                      <span className="manchete block text-2xl sm:text-[1.75rem]">{l.nome}</span>
                      {parte > 0 && (
                        <span aria-hidden className="mt-1.5 block h-1 bg-branco/10">
                          <span className={`block h-full ${i === 0 ? "bg-amarelo" : "bg-branco/55"}`} style={{ width: `${parte}%` }} />
                        </span>
                      )}
                    </span>
                  </span>
                </td>
                <td className="numeros py-3 pl-5 text-right font-impacto text-3xl">
                  {l.valor}
                  {l.valor && tabela.unidade && <span className="ml-1.5 font-texto text-sm text-cinza">{tabela.unidade}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {fonte && (
        <p className="mt-auto border-t border-branco/15 pt-4 text-sm text-cinza">
          {atualizada && `Atualizada em ${dataCurta(atualizada)}. `}Fonte:{" "}
          <a href={fonte.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-branco">
            {fonte.nome}
          </a>
        </p>
      )}
    </div>
  );
}
