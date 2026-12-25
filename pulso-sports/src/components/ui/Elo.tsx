import Link from "next/link";
import type { ComponentProps } from "react";

const previa = process.env.NEXT_PUBLIC_PREVIA === "1";

/** Na prévia estática cada rota vira um arquivo na mesma pasta. */
export function endereco(href: string): string {
  if (!previa || !href.startsWith("/")) return href;
  const [caminho, ancora] = href.split("#");
  const arquivo = caminho === "/" ? "index" : caminho.slice(1).replaceAll("/", "-");
  return `${arquivo}.html${ancora ? `#${ancora}` : ""}`;
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Link interno do site. */
export function Elo({ href, ...resto }: Props) {
  return previa ? <a href={endereco(href)} {...(resto as ComponentProps<"a">)} /> : <Link href={href} {...resto} />;
}
