"use client";

import { usePainel } from "@/components/layout/Painel";
import { useAgora } from "@/lib/agora";
import { diasAte } from "@/lib/tempo";

const ABERTURA_DA_COPA = "2027-06-24";
const JOGOS_DO_BRASIL = [
  { data: "24 jun", adversario: "Nova Zelândia", local: "Maracanã, Rio de Janeiro" },
  { data: "29 jun", adversario: "Coreia do Norte", local: "São Paulo" },
  { data: "4 jul", adversario: "Áustria ou El Salvador", local: "Brasília" },
];

/** Contagem para a Copa Feminina e os três jogos já marcados do Brasil. */
export function ChamadaCopa() {
  const { abrir } = usePainel();
  const agora = useAgora();
  const dias = agora === null ? null : diasAte(ABERTURA_DA_COPA, agora);

  return (
    <section aria-labelledby="titulo-chamada" className="chamada bg-amarelo text-preto">
      <div className="secao conteiner grid items-center gap-x-16 gap-y-9 lg:grid-cols-2">
        <div>
          <h2 id="titulo-chamada" className="titulo-secao">Copa Feminina no Brasil</h2>
          <p className="mt-2 text-xl">
            {dias === null ? "\u00a0" : dias === 0 ? "O torneio já começou." : `Faltam ${dias} dias para a abertura, em 24 de junho de 2027.`}
          </p>
          <button
            type="button"
            onClick={() => abrir({ tipo: "noticia", id: "copa-feminina-grupo-do-brasil" })}
            className="botao botao-preto mt-6"
          >
            Saiba sobre o grupo do Brasil
          </button>
        </div>
        <table className="w-full text-left">
          <caption className="rotulo pb-2 text-left">Jogos do Brasil na primeira fase</caption>
          <tbody>
            {JOGOS_DO_BRASIL.map((j) => (
              <tr key={j.data} className="border-t-2 border-preto">
                <td className="whitespace-nowrap py-4 pr-5 align-top font-impacto text-2xl leading-[1.15] sm:text-3xl">{j.data}</td>
                <td className="py-4">
                  <span className="manchete block text-2xl sm:text-3xl">{j.adversario}</span>
                  <span className="text-[0.9375rem]">{j.local}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
