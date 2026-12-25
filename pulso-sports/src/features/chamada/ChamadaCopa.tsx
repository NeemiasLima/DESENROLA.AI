"use client";

import { ArrowRight } from "lucide-react";
import { usePainel } from "@/components/layout/Painel";
import { useAgora } from "@/lib/agora";
import { diasAte } from "@/lib/tempo";

const ABERTURA_DA_COPA = "2027-06-24";
const CIDADES = [
  "Belo Horizonte", "Brasília", "Fortaleza", "Porto Alegre",
  "Recife", "Rio de Janeiro", "Salvador", "São Paulo",
];

/** Chamada editorial: contagem real para a abertura da Copa Feminina de 2027. */
export function ChamadaCopa() {
  const { abrir } = usePainel();
  const agora = useAgora();
  const dias = agora === null ? null : diasAte(ABERTURA_DA_COPA, agora);

  return (
    <section aria-labelledby="titulo-chamada" className="chamada overflow-hidden bg-amarelo text-preto">
      <div className="secao conteiner grid items-end gap-x-12 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 id="titulo-chamada" className="font-impacto whitespace-nowrap text-[26vw] uppercase leading-[1.02] lg:text-[clamp(8rem,14.2vw,14.5rem)]">
            2027 é <br />
            em casa
          </h2>
        </div>
        <div className="lg:pb-5">
          <p className="flex items-end gap-4">
            <span className="numeros min-w-[1.4em] font-impacto text-[clamp(5rem,9vw,8.5rem)] leading-[0.95]">{dias ?? ""}</span>
            <span className="manchete pb-2 text-3xl">
              {dias === 0 ? "A bola já rolou" : <>dias para a <br />abertura no Maracanã</>}
            </span>
          </p>
          <p className="mt-6 max-w-[44ch] border-t-2 border-preto pt-5 text-lg">
            A Copa do Mundo Feminina chega ao Brasil com 32 seleções em oito cidades: {CIDADES.slice(0, -1).join(", ")} e{" "}
            {CIDADES.at(-1)}.
          </p>
          <button
            type="button"
            onClick={() => abrir({ tipo: "noticia", id: "copa-feminina-2027-guia" })}
            style={{ "--fundo-corte": "var(--color-preto)" } as React.CSSProperties}
            className="corte rotulo ml-1 mt-7 flex h-13 items-center gap-3 px-8 text-[0.9375rem] font-bold text-branco"
          >
            Ler o guia da Copa <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
