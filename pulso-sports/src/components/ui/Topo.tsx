import Image from "next/image";

type Props = { titulo: string; texto?: string; imagem: string; alt?: string; children?: React.ReactNode; emblema?: React.ReactNode };

/** Abertura das páginas internas: foto, título inclinado e uma linha de texto. */
export function Topo({ titulo, texto, imagem, alt = "", children, emblema }: Props) {
  return (
    <div className="relative isolate flex min-h-[19rem] items-end overflow-clip bg-preto sm:min-h-[25rem]">
      <Image src={imagem} alt={alt} fill preload sizes="100vw" className="topo-foto -z-10 object-cover object-[50%_40%] opacity-85" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/35 to-preto/50" />
      <div aria-hidden className="textura absolute inset-0 -z-10" />
      <div className="conteiner pb-9 pt-28 sm:pb-12">
        {emblema && <div className="mb-4 flex h-20 w-44 items-end sm:h-28 sm:w-56">{emblema}</div>}
        <h1 className="titulo-secao">{titulo}</h1>
        {texto && <p className="mt-2 max-w-[60ch] text-branco/85 sm:text-lg">{texto}</p>}
        {children}
      </div>
    </div>
  );
}
