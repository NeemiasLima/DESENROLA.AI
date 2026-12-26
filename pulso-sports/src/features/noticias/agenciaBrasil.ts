import "server-only";
import { unstable_cache } from "next/cache";
import { creditoDe, FOTOS } from "@/config/fotos";
import type { Noticia } from "./tipos";

/**
 * Esportes da Agência Brasil. A reprodução é autorizada a veículos de comunicação,
 * com fins jornalísticos e indicação da fonte (agenciabrasil.ebc.com.br/sobre).
 * Outros usos comerciais pedem licença: licenciamento@ebc.com.br.
 * As fotos de lá têm donos variados, então as capas são do próprio site.
 */
const FEED = "https://agenciabrasil.ebc.com.br/rss/esportes/feed.xml";
export const ORIGEM = "https://agenciabrasil.ebc.com.br/esportes/noticia/";

type Capa = { imagem: string; alt: string; foto: keyof typeof FOTOS };
const capa = (foto: keyof typeof FOTOS, imagem: string, alt: string): Capa => ({ foto, imagem: `/imagens/${imagem}.webp`, alt });

/** Só entra o que cabe numa categoria do site e tem capa que não engana. */
const ASSUNTOS: { categoria: string; sobre: RegExp; capas: Capa[] }[] = [
  { categoria: "Vôlei", sobre: /v[ôo]lei/i, capas: [capa("volei", "noticias/volei", "Ginásio em jogo de vôlei")] },
  { categoria: "Basquete", sobre: /basquete|\bNBA\b|\bNBB\b/i, capas: [capa("warriors", "estadios/warriors", "Chase Center"), capa("knicks", "estadios/knicks", "Madison Square Garden")] },
  { categoria: "Fórmula 1", sobre: /f[óo]rmula 1|\bF1\b|Bortoleto/i, capas: [capa("f1car", "competicoes/f1", "Carro de Fórmula 1 na pista")] },
  { categoria: "Tênis", sobre: /João Fonseca/i, capas: [capa("fonseca", "noticias/fonseca", "João Fonseca em quadra")] },
  {
    categoria: "Futebol",
    sobre: /futebol|Brasileir[ãa]o|S[ée]rie [ABC]\b|Libertadores|Sul-Americana|Copa do Brasil|Copa Feminina|Supercopa|Campeonato (Carioca|Paulista|Mineiro|Gaúcho)/i,
    capas: [capa("maracana", "competicoes/copa", "Maracanã lotado"), capa("flamengo", "noticias/flamengo", "Torcida no Maracanã"), capa("palmeiras", "noticias/palmeiras", "Allianz Parque")],
  },
];

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", ordm: "º", ordf: "ª", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };
const decodificar = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (tudo, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTIDADES[e] ?? tudo),
  );

/** Do HTML do feed, só o texto dos parágrafos. Imagens, rastreadores e "relacionadas" ficam de fora. */
const paragrafosDe = (html: string) =>
  html
    .replace(/<h3>[\s\S]*?<\/ul>/gi, "")
    .split(/<\/p>/i)
    .map((p) => decodificar(p.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 1);

type Item = { titulo: string; link: string; data: string; corpo: string[] };
const campo = (bloco: string, nome: string) => new RegExp(`<${nome}>([\\s\\S]*?)</${nome}>`).exec(bloco)?.[1].trim() ?? "";

async function ler(): Promise<Item[]> {
  const resposta = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { "User-Agent": "PulsoSports/1.0" } });
  if (!resposta.ok) throw new Error(`Agência Brasil respondeu ${resposta.status}`);
  const xml = await resposta.text();
  return xml.split("<item>").slice(1).flatMap((bloco) => {
    const titulo = decodificar(campo(bloco, "title"));
    const link = decodificar(campo(bloco, "link"));
    const quando = Date.parse(campo(bloco, "pubDate"));
    const corpo = paragrafosDe(decodificar(campo(bloco, "description")));
    if (!titulo || !link.startsWith(ORIGEM) || Number.isNaN(quando) || !corpo.length) return [];
    return [{ titulo, link, data: new Date(quando - 3 * 3_600_000).toISOString().slice(0, 10), corpo }];
  });
}

const guardado = unstable_cache(ler, ["agencia-brasil"], { revalidate: 900 });
const previa = process.env.NEXT_PUBLIC_PREVIA === "1";

export async function noticiasDaAgenciaBrasil(): Promise<Noticia[]> {
  const itens = await guardado().catch(() => []);
  return itens.flatMap((i, n): Noticia[] => {
    const assunto = ASSUNTOS.find((a) => a.sobre.test(`${i.titulo} ${i.corpo[0]}`));
    if (!assunto) return [];
    const c = assunto.capas[n % assunto.capas.length];
    const inicio = i.corpo[0];
    return [{
      slug: `ab-${i.link.slice(ORIGEM.length).replace("/", "-")}`,
      categoria: assunto.categoria,
      competicao: /Copa Feminina|Copa do Mundo Feminina/i.test(i.titulo) ? "copa-feminina-2027" : /Brasileir[ãa]o/i.test(i.titulo) ? "brasileirao" : undefined,
      titulo: i.titulo,
      linhaFina: inicio.length > 180 ? `${inicio.slice(0, inicio.lastIndexOf(" ", 180))}…` : inicio,
      data: i.data,
      imagem: c.imagem,
      alt: c.alt,
      credito: creditoDe(FOTOS[c.foto]),
      corpo: i.corpo,
      fontes: [{ nome: "Agência Brasil", url: i.link }],
      autor: "Agência Brasil",
      // A prévia é uma cópia parada, sem página para cada texto novo.
      externo: previa ? i.link : undefined,
    }];
  });
}
