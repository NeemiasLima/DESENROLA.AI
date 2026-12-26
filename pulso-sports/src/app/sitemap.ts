import type { MetadataRoute } from "next";
import { navegacao, navegacaoInstitucional } from "@/config/navegacao";
import { site } from "@/config/site";
import { listarCompeticoes } from "@/features/competicoes/servico";
import { listarCategorias, listarNoticias } from "@/features/noticias/servico";
import { paraSlug } from "@/lib/texto";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [noticias, categorias, competicoes] = await Promise.all([listarNoticias(), listarCategorias(), listarCompeticoes()]);
  return [
    { url: site.url, changeFrequency: "hourly", priority: 1 },
    ...[...navegacao, ...navegacaoInstitucional].map((n) => ({ url: `${site.url}${n.href}` })),
    ...categorias.map((c) => ({ url: `${site.url}/categorias/${paraSlug(c)}` })),
    ...competicoes.map((c) => ({ url: `${site.url}/competicoes/${c.id}` })),
    ...noticias.filter((n) => !n.externo && !n.autor).map((n) => ({ url: `${site.url}/noticias/${n.slug}`, lastModified: n.data })),
  ];
}
