import Image from "next/image";

const FOTO = "/imagens/copa-taca.webp";

/** Foto real da taça, sem fundo. Balança em 3D e recebe um reflexo de luz. */
export function Taca({ comemorando }: { comemorando: boolean }) {
  return (
    <div className="taca" data-comemorando={comemorando || undefined}>
      <div className="taca-balanco">
        <Image src={FOTO} alt="Taça da Copa do Mundo Feminina da Fifa" width={244} height={900} sizes="6rem" className="h-full w-auto" />
        <span aria-hidden className="taca-reflexo" style={{ maskImage: `url(${FOTO})`, WebkitMaskImage: `url(${FOTO})` }} />
      </div>
    </div>
  );
}
