import { Escudo } from "@/features/jogos/Escudo";
import type { Jogo } from "@/features/jogos/tipos";
import { dataCurta } from "@/lib/tempo";

const FASES = ["16 avos", "Oitavas", "Quartas", "Semifinal", "3º lugar", "Final"];
const CAMPEA = "Espanha";

/** Quem passou: no empate, o texto do jogo diz quem venceu nos pênaltis. */
const venceu = (j: Jogo, i: number) => (j.placar![0] === j.placar![1] ? !!j.destaque?.startsWith([j.casa, j.fora][i].nome) : j.placar![i] > j.placar![1 - i]);

/** O mata-mata de 2026, fase a fase, com o caminho da campeã em amarelo. */
export function MataMataDaCopa({ jogos }: { jogos: Jogo[] }) {
  return (
    <section aria-labelledby="titulo-mata-mata-2026" className="conteiner pb-14">
      <h2 id="titulo-mata-mata-2026" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Mata-mata</h2>
      <p className="mt-2 text-branco/80">O caminho da Espanha está em amarelo.</p>
      <div tabIndex={0} role="region" aria-label="Fases do mata-mata" className="rolagem-x mt-6 flex snap-x gap-4 pb-2">
        {FASES.map((fase) => (
          <div key={fase} className="w-[17.5rem] shrink-0 snap-start">
            <h3 className="inclinado font-impacto text-2xl uppercase">{fase}</h3>
            <ul className="mt-3 grid gap-2">
              {jogos.filter((j) => j.selo === fase && j.placar).map((j) => {
                const daCampea = [j.casa.nome, j.fora.nome].includes(CAMPEA);
                return (
                  <li key={j.id} className={`border-l-4 bg-preto-2 px-3.5 py-3 ${daCampea ? "border-amarelo" : "border-grafite"}`}>
                    {[j.casa, j.fora].map((t, i) => (
                      <p key={t.nome} className={`flex items-center gap-2.5 py-0.5 ${venceu(j, i) ? "" : "text-cinza"}`}>
                        <Escudo time={t} className="h-5 w-7" />
                        <span className="manchete text-lg">{t.nome}</span>
                        <span className="numeros ml-auto font-impacto text-xl">{j.placar![i]}</span>
                      </p>
                    ))}
                    <p className="mt-1.5 text-xs text-cinza">{dataCurta(new Date(j.inicio - 10_800_000).toISOString().slice(0, 10))}{j.destaque ? `. ${j.destaque}` : ""}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
