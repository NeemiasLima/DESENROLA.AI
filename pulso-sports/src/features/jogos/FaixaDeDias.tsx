import { rotuloDoDia } from "@/lib/tempo";

/** Um botão por dia com jogo, com a quantidade de partidas. */
export function FaixaDeDias({ dias, dia, hoje, total, aoMudar }: {
  dias: number[];
  dia: number;
  hoje: number;
  total: (dia: number) => number;
  aoMudar: (dia: number) => void;
}) {
  return (
    <div role="group" aria-label="Escolher o dia" className="rolagem-x mt-6 flex rounded-xl bg-[#ececec] sm:rounded-2xl">
      {dias.map((d) => {
        const rotulo = rotuloDoDia(d, hoje);
        const n = total(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={d === dia}
            onClick={() => aoMudar(d)}
            className="group min-w-[5.4rem] max-w-48 flex-1 rounded-xl px-2 py-3 text-center transition-colors hover:bg-[#dcdcdc] focus-visible:-outline-offset-2 aria-pressed:bg-preto aria-pressed:text-branco sm:rounded-2xl"
          >
            <span className="block font-interface text-[0.6875rem] font-bold uppercase tracking-wide">{rotulo.nome}</span>
            <span className="numeros block font-interface text-2xl font-extrabold leading-tight">{rotulo.numero}</span>
            <span className="block text-xs text-cinza-escuro group-aria-pressed:text-cinza">{n === 1 ? "1 jogo" : `${n} jogos`}</span>
            <span className="sr-only">{rotulo.completo}</span>
          </button>
        );
      })}
    </div>
  );
}
