import Image from "next/image";

/** Marcas oficiais dos campeonatos, usadas só para identificar cada um. */
const EMBLEMAS: Record<string, [largura: number, altura: number]> = {
  "premier-league": [420, 177],
  laliga: [420, 321],
  brasileirao: [369, 360],
  "formula-1": [420, 105],
  nba: [158, 360],
  "superliga-masculina": [420, 158],
};

export const temEmblema = (id: string) => id in EMBLEMAS;

/** Escudo do campeonato. Competição sem arquivo não mostra nada. */
export function Emblema({ id, className = "" }: { id: string; className?: string }) {
  const medidas = EMBLEMAS[id];
  if (!medidas) return null;
  return (
    <Image
      key={id}
      src={`/imagens/ligas/${id}.webp`}
      alt=""
      width={medidas[0]}
      height={medidas[1]}
      sizes="16rem"
      className={`object-contain drop-shadow-[0_2px_10px_rgb(0_0_0/.6)] ${className}`}
    />
  );
}
