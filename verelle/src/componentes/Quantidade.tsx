import { MAX } from "../estado/sacola";

export function Quantidade({ valor, mudar, nome }: { valor: number; mudar: (n: number) => void; nome: string }) {
  return (
    <div className="quantidade" role="group" aria-label={`Quantidade de ${nome}`}>
      <button onClick={() => mudar(valor - 1)} aria-label="Diminuir">−</button>
      <output aria-live="polite">{valor}</output>
      <button onClick={() => mudar(valor + 1)} disabled={valor >= MAX} aria-label="Aumentar">+</button>
    </div>
  );
}
