"use client";

import { useState } from "react";
import { Bandeira } from "./Bandeira";
import { GRUPOS, SEDES, SELECOES } from "./dados";
import { quando } from "./data";
import { caminhoDe, jogo, nomeDaVaga } from "./regras";

const FASE = ["Oitavas", "Quartas", "Semifinal", "Final"];

/** Quem a seleção pode pegar, passando em 1º ou em 2º. */
export function CaminhoDaSelecao() {
  const [id, setId] = useState("bra");
  const grupo = GRUPOS.find((g) => g.selecoes.some((s) => s.id === id))!;
  const selecao = SELECOES[id];

  return (
    <section aria-labelledby="titulo-caminho" className="claro emenda bg-branco text-preto">
      <div className="conteiner py-14">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2 id="titulo-caminho" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Caminho até a final</h2>
          <label className="flex min-w-0 max-w-full items-center gap-3 font-interface text-sm font-bold">
            Seleção
            <select value={id} onChange={(e) => setId(e.target.value)} className="h-12 min-w-0 border-2 border-preto bg-branco px-3 text-base">
              {GRUPOS.map((g) => (
                <optgroup key={g.letra} label={`Grupo ${g.letra}`}>
                  {g.selecoes.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-7 grid gap-x-12 gap-y-10 lg:grid-cols-2" aria-live="polite">
          {[1, 2].map((posicao) => (
            <div key={posicao}>
              <h3 className="flex items-center gap-3 border-b-4 border-preto pb-3">
                <Bandeira codigos={selecao.bandeiras} className="h-7 w-10" />
                <span className="inclinado font-impacto text-2xl uppercase leading-tight">
                  {selecao.nome} em {posicao}º do Grupo {grupo.letra}
                </span>
              </h3>
              <ol>
                {caminhoDe(`${grupo.letra}${posicao}`).map(({ jogo: j, rival }, i) => (
                  <li key={j.numero} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-b border-preto/15 py-4">
                    <span className="font-impacto text-xl uppercase leading-tight">{FASE[i]}</span>
                    <span>
                      <Rival vaga={rival} />
                      <span className="mt-1 block text-sm text-cinza-escuro">
                        {quando(j.inicio)}, {SEDES[j.sede].estadio}, {SEDES[j.sede].cidade}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Nas oitavas mostra as quatro possíveis rivais; depois, de que jogo ela vem. */
function Rival({ vaga }: { vaga: string }) {
  if (vaga[0] === "V") {
    const numero = Number(vaga.slice(1));
    const { vagas } = jogo(numero);
    if (numero > 60) return <span className="font-bold">Quem vencer a outra semifinal</span>;
    if (numero > 56) {
      const letras = vagas.flatMap((v) => jogo(Number(v.slice(1))).vagas.map((x) => x[0])).sort();
      return <span className="font-bold">Alguém dos grupos {letras.slice(0, -1).join(", ")} ou {letras.at(-1)}</span>;
    }
    return <span className="font-bold">Quem vencer entre {nomeDaVaga(vagas[0])} e {nomeDaVaga(vagas[1])}</span>;
  }
  const { selecoes } = GRUPOS.find((g) => g.letra === vaga[0])!;
  return (
    <>
      <span className="font-bold">{nomeDaVaga(vaga)}</span>
      <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
        {selecoes.map((s) => (
          <span key={s.id} className="flex items-center gap-1.5">
            <Bandeira codigos={s.bandeiras} className="h-3.5 w-5 ring-preto/25" />
            {s.nome}
          </span>
        ))}
      </span>
    </>
  );
}
