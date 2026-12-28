interface Props {
  nome: string; alt: string; largura: number; altura: number;
  /** há um enquadramento próprio para telas em pé */
  vertical?: boolean;
  sizes?: string; prioridade?: boolean; className?: string;
}
const url = (n: string) => `${import.meta.env.BASE_URL}campanha/${n}.webp`;

export function Imagem({ nome, alt, largura, altura, vertical, sizes = "100vw", prioridade, className }: Props) {
  return (
    <picture>
      {vertical && <source media="(max-aspect-ratio: 1/1)" srcSet={url(`${nome}-v`)} width={900} height={1350} />}
      <img
        className={className} src={url(nome)} alt={alt} width={largura} height={altura} sizes={sizes}
        srcSet={`${url(`${nome}-m`)} ${Math.round(largura / 2)}w, ${url(nome)} ${largura}w`}
        loading={prioridade ? "eager" : "lazy"} decoding="async" fetchPriority={prioridade ? "high" : undefined}
      />
    </picture>
  );
}

/** Frasco ou flor com fundo transparente. */
export function Recorte({ nome, className, alt = "", largura = 640, altura = 860, prioridade }: { nome: string; className?: string; alt?: string; largura?: number; altura?: number; prioridade?: boolean }) {
  return <img className={className} src={url(`r-${nome}`)} alt={alt} width={largura} height={altura} loading={prioridade ? "eager" : "lazy"} decoding="async" draggable={false} />;
}
