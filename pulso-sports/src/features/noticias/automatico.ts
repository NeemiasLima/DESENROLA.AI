import "server-only";
import { unstable_cache } from "next/cache";
import { creditoDe, FOTOS } from "@/config/fotos";
import type { Noticia } from "./tipos";

/**
 * Manchetes da ESPN Brasil. O site mostra título e resumo, e o clique abre a
 * matéria original. As capas são fotos do próprio site: as da ESPN são de agência.
 * É um serviço aberto, mas não oficial: se parar, ficam as notícias da redação.
 */
type Capa = { imagem: string; alt: string; foto: keyof typeof FOTOS };
type Fonte = { liga: string; categoria: string; competicao: string; capas: Capa[] };

const capa = (foto: keyof typeof FOTOS, imagem: string, alt: string): Capa => ({ foto, imagem: `/imagens/${imagem}.webp`, alt });

const FONTES: Fonte[] = [
  { liga: "soccer/bra.1", categoria: "Futebol", competicao: "brasileirao", capas: [capa("maracana", "competicoes/copa", "Maracanã lotado"), capa("flamengo", "noticias/flamengo", "Torcida no Maracanã"), capa("palmeiras", "noticias/palmeiras", "Allianz Parque")] },
  { liga: "soccer/eng.1", categoria: "Futebol", competicao: "premier-league", capas: [capa("newcastle", "estadios/newcastle", "St James' Park"), capa("boxing", "noticias/boxing", "Estádio do Everton")] },
  { liga: "soccer/esp.1", categoria: "Futebol", competicao: "laliga", capas: [capa("madrid", "estadios/madrid", "Santiago Bernabéu")] },
  { liga: "soccer/uefa.champions", categoria: "Futebol", competicao: "champions-league", capas: [capa("villa", "estadios/villa", "Villa Park")] },
  { liga: "basketball/nba", categoria: "Basquete", competicao: "nba", capas: [capa("warriors", "estadios/warriors", "Chase Center"), capa("lakers", "estadios/lakers", "Crypto.com Arena"), capa("knicks", "estadios/knicks", "Madison Square Garden")] },
  { liga: "racing/f1", categoria: "Fórmula 1", competicao: "formula-1", capas: [capa("f1car", "competicoes/f1", "Carro de Fórmula 1 na pista")] },
];

type Artigo = { id: number; type: string; headline: string; description?: string; published: string; links?: { web?: { href?: string } } };

/** Vídeos, palpites de aposta e propaganda de assinatura ficam de fora. */
const serve = (a: Artigo) =>
  a.type !== "Media" && !/palpite|odds|apost/i.test(`${a.headline} ${a.description ?? ""}`) && !/\/(video|disneyplus)\//.test(a.links?.web?.href ?? "/video/");

async function ler(liga: string): Promise<Artigo[]> {
  const resposta = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${liga}/news?lang=pt&region=br&limit=20`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!resposta.ok) throw new Error(`ESPN respondeu ${resposta.status}`);
  const { articles = [] } = (await resposta.json()) as { articles?: Artigo[] };
  // Só o que o site usa vai para o cache.
  return articles.filter(serve).slice(0, 6).map(({ id, type, headline, description, published, links }) => ({ id, type, headline, description, published, links }));
}

const guardado = unstable_cache(ler, ["espn-noticias"], { revalidate: 900 });
const emBrasilia = (instante: string) => new Date(Date.parse(instante) - 3 * 3_600_000).toISOString().slice(0, 10);

export async function noticiasDaESPN(): Promise<Noticia[]> {
  const listas = await Promise.all(FONTES.map(async (f) => (await guardado(f.liga).catch(() => [])).map((a) => ({ a, f }))));
  const vistas = new Set<number>();
  return listas
    .flat()
    .filter(({ a }) => a.links?.web?.href?.startsWith("https://www.espn.com.br/") && !vistas.has(a.id) && vistas.add(a.id))
    .sort((x, y) => y.a.published.localeCompare(x.a.published))
    .map(({ a, f }): Noticia => {
      const c = f.capas[a.id % f.capas.length];
      return {
        slug: `espn-${a.id}`,
        categoria: f.categoria,
        competicao: f.competicao,
        titulo: a.headline,
        linhaFina: a.description ?? "",
        data: emBrasilia(a.published),
        imagem: c.imagem,
        alt: c.alt,
        credito: creditoDe(FOTOS[c.foto]),
        corpo: [],
        fontes: [{ nome: "ESPN", url: a.links!.web!.href! }],
        externo: a.links!.web!.href!,
      };
    });
}
