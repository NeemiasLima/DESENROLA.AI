import Image from "next/image";

/** Uma bandeira, ou duas cortadas na diagonal quando a vaga está em disputa. */
export function Bandeira({ codigos, className = "h-6 w-8" }: { codigos: string[]; className?: string }) {
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-hidden ring-1 ring-branco/25 ${className}`}>
      {codigos.map((c, i) => (
        <Image
          key={c}
          src={`/imagens/bandeiras/${c}.webp`}
          alt=""
          fill
          unoptimized
          className="object-cover"
          style={codigos.length > 1 ? { clipPath: i ? "polygon(100% 0, 100% 100%, 0 100%)" : "polygon(0 0, 100% 0, 0 100%)" } : undefined}
        />
      ))}
    </span>
  );
}
