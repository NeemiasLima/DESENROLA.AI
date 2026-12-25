import { Escudo } from "@/features/jogos/Escudo";
import { timePorNome } from "@/features/jogos/escudos";
import { dataCurta } from "@/lib/tempo";
import type { Competicao, GrupoDaTabela, LinhaDaTabela, Zona } from "./tipos";

/** Nomes por extenso, para o título de cada coluna e para leitores de tela. */
const POR_EXTENSO: Record<string, string> = {
  Pts: "Pontos",
  J: "Jogos",
  V: "Vitórias",
  E: "Empates",
  D: "Derrotas",
  GP: "Gols pró",
  GC: "Gols contra",
  SG: "Saldo de gols",
  "Aprov.": "Aproveitamento",
  Atrás: "Jogos atrás do líder",
};

const DIVIDIR_ACIMA_DE = 12;

/** Classificação inteira. Em tela larga, tabelas longas ficam em duas colunas. */
export function Tabela({ competicao, dividir = true, resumida = false }: { competicao: Competicao; dividir?: boolean; resumida?: boolean }) {
  const { tabela, atualizada, fonte } = competicao;
  if (!tabela) return <p className="text-cinza">A classificação aparece aqui quando a competição começar.</p>;
  const { grupos, zonas } = tabela;
  const colunas = new Set(grupos.flatMap((g) => g.colunas.slice(1)));

  const partes = grupos.flatMap((g) => {
    if (!dividir || grupos.length > 1 || g.linhas.length <= DIVIDIR_ACIMA_DE) return [{ grupo: g, linhas: g.linhas, continua: false }];
    const meio = Math.ceil(g.linhas.length / 2);
    return [
      { grupo: g, linhas: g.linhas.slice(0, meio), continua: false },
      { grupo: g, linhas: g.linhas.slice(meio), continua: true },
    ];
  });

  return (
    <div>
      <p className="text-sm text-cinza">{tabela.titulo}</p>
      <div className={`mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 ${partes.length > 1 ? "xl:grid-cols-[repeat(2,minmax(0,1fr))]" : ""} ${grupos.length > 1 ? "gap-y-9" : ""}`}>
        {partes.map(({ grupo, linhas, continua }) => (
          <Parte
            key={`${grupo.nome}-${linhas[0].posicao}`}
            grupo={grupo}
            linhas={linhas}
            zonas={zonas}
            continua={continua}
            resumida={resumida}
            rotulo={`${competicao.nome}${grupo.nome ? `, ${grupo.nome}` : ""}, posições ${linhas[0].posicao} a ${linhas[linhas.length - 1].posicao}`}
          />
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {zonas.map((z) => (
          <span key={z.nome} className="flex items-center gap-2">
            <span aria-hidden className="h-3.5 w-1.5 -skew-x-12" style={{ background: z.cor }} />
            {z.nome}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-cinza">
        {[...colunas].filter((c) => POR_EXTENSO[c]).map((c) => `${c}: ${POR_EXTENSO[c].toLowerCase()}`).join(". ")}
        {colunas.size > 0 && ". "}
        {atualizada && `Atualizada em ${dataCurta(atualizada)}. `}
        {fonte && (
          <>
            Fonte:{" "}
            <a href={fonte.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-branco">
              {fonte.nome}
            </a>
          </>
        )}
      </p>
    </div>
  );
}

type PropsDaParte = { grupo: GrupoDaTabela; linhas: LinhaDaTabela[]; zonas: Zona[]; continua: boolean; resumida: boolean; rotulo: string };

function Parte({ grupo, linhas, zonas, continua, resumida, rotulo }: PropsDaParte) {
  const [primeira = "Nome", ...colunas] = grupo.colunas;
  const emTexto = colunas.map((_, i) => Number.isNaN(Number((linhas[0].valores[i] ?? "0").replace(/[%,+]/g, ""))));
  // Na página inicial, o celular mostra só o topo da tabela.
  return (
    <div className={resumida && continua ? "max-xl:hidden" : ""}>
      {grupo.nome && <h3 className="inclinado mb-1 font-impacto text-2xl uppercase">{grupo.nome}</h3>}
      <div tabIndex={0} role="region" aria-label={rotulo} className="rolagem-x focus-visible:-outline-offset-2">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead className={continua ? "max-xl:sr-only" : ""}>
            <tr className="text-xs font-bold uppercase text-cinza">
              <th scope="col" className="sticky left-0 z-10 bg-preto py-2 pl-3 font-interface">{primeira}</th>
              {colunas.map((c, i) => (
                <th key={c} scope="col" className={`px-2 py-2 font-interface ${emTexto[i] ? "" : "text-right"}`}>
                  <abbr title={POR_EXTENSO[c]} className="no-underline">{c}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => {
              const time = timePorNome(l.nome);
              const zona = l.zona === undefined ? undefined : zonas[l.zona];
              return (
                <tr key={l.nome} className={`group ${resumida && l.posicao > 6 ? "max-xl:hidden" : ""}`}>
                  <th scope="row" className="sticky left-0 z-10 border-t border-branco/12 bg-preto py-0 pl-3 pr-3 font-normal group-hover:bg-grafite">
                    <span aria-hidden className="absolute inset-y-1 left-0 w-1 -skew-x-6" style={{ background: zona?.cor }} />
                    <span className="flex h-12 items-center gap-3">
                      <span className={`numeros w-6 shrink-0 text-right font-impacto text-lg ${l.posicao === 1 ? "text-amarelo" : "text-cinza"}`}>{l.posicao}</span>
                      {time?.escudo && <Escudo time={time} className="size-7" />}
                      <span className="manchete whitespace-nowrap text-xl max-sm:max-w-[7.6rem] max-sm:truncate">{l.nome}</span>
                      {zona && <span className="sr-only">, {zona.nome}</span>}
                    </span>
                  </th>
                  {colunas.map((c, i) => (
                    <td
                      key={c}
                      className={`numeros whitespace-nowrap border-t border-branco/12 px-2 group-hover:bg-grafite ${
                        i === 0 ? "font-impacto text-xl" : "text-[0.9375rem] text-branco/80"
                      } ${emTexto[i] ? "" : "text-right"}`}
                    >
                      {c === "SG" && Number(l.valores[i]) > 0 ? `+${l.valores[i]}` : l.valores[i]?.replace("-", "\u2212")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
