"use client";

import { useEffect, useState } from "react";
import { ChaveEm3D } from "./ChaveEm3D";
import { GruposEm3D } from "./GruposEm3D";
import { completar, lerPalpite, marcarNoGrupo, marcarVencedor, PALPITE_VAZIO } from "./regras";
import type { Palpite } from "./tipos";

const CHAVE = "pulso-copa-2027";

/** Grupos e mata-mata ligados pelo mesmo palpite, guardado no navegador. */
export function CopaInterativa() {
  const [palpite, setPalpite] = useState<Palpite>(PALPITE_VAZIO);

  useEffect(() => {
    // O palpite guardado só existe no navegador: entra depois da hidratação.
    const quadro = requestAnimationFrame(() => {
      try {
        setPalpite(lerPalpite(localStorage.getItem(CHAVE)));
      } catch {
        // Navegador sem armazenamento: o palpite vale só nesta visita.
      }
    });
    return () => cancelAnimationFrame(quadro);
  }, []);

  const mudar = (novo: Palpite) => {
    setPalpite(novo);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(novo));
    } catch {
      // Idem.
    }
  };

  const gruposProntos = Object.values(palpite.grupos).filter((g) => g.length === 2).length;

  return (
    <>
      <section aria-labelledby="titulo-grupos" className="textura">
        <div className="conteiner py-14">
          <h2 id="titulo-grupos" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Fase de grupos</h2>
          <p className="mt-3 max-w-[62ch] text-branco/85">
            Gire os grupos e monte seu palpite: o primeiro toque marca quem passa em 1º, o segundo, quem passa em 2º. Toque de novo para desmarcar.
          </p>
          <div className="mt-6">
            <GruposEm3D palpite={palpite} aoMarcar={(letra, selecao) => mudar(marcarNoGrupo(palpite, letra, selecao))} />
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-mata-mata" className="overflow-hidden border-t border-branco/12 bg-preto">
        <div className="conteiner py-14">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div>
              <h2 id="titulo-mata-mata" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Mata-mata</h2>
              <p className="mt-3 max-w-[62ch] text-branco/85">
                Quem você marcou nos grupos já aparece no lugar certo. Toque em uma seleção para ela avançar até a taça.
                <span className="max-xl:hidden"> Arraste o fundo para girar a cena.</span>
              </p>
              <p aria-live="polite" className="mt-1 text-sm text-cinza">
                {gruposProntos === 8 ? "Todos os grupos preenchidos." : `${gruposProntos} de 8 grupos preenchidos.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={() => mudar(completar(palpite))} className="botao">Completar no sorteio</button>
              <button type="button" onClick={() => mudar(PALPITE_VAZIO)} className="botao botao-escuro">Limpar palpite</button>
            </div>
          </div>
          <div className="mt-7">
            <ChaveEm3D palpite={palpite} aoVencer={(numero, selecao) => mudar(marcarVencedor(palpite, numero, selecao))} />
          </div>
        </div>
      </section>
    </>
  );
}
