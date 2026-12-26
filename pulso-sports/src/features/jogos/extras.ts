import "server-only";
import { unstable_cache } from "next/cache";
import { emLotes } from "@/lib/listas";
import { EXTRAS, lerPlacares } from "./espn";
import type { Jogo, Time } from "./tipos";

const DIA = 86_400_000;
const previa = process.env.NEXT_PUBLIC_PREVIA === "1";
const lerMes = unstable_cache((c: string, m: string) => lerPlacares(c, m), ["agenda-extra"], { revalidate: 600 });
const mesDe = (instante: number) => new Date(instante).toISOString().slice(0, 7).replace("-", "");

/** De anteontem até duas semanas à frente, nas ligas que o site só acompanha pela agenda. */
export async function jogosDasOutrasLigas(): Promise<Jogo[]> {
  const agora = Date.now();
  const [de, ate] = [agora - 2 * DIA, agora + 14 * DIA];
  const pedidos = Object.keys(EXTRAS).flatMap((c) => [...new Set([mesDe(de), mesDe(ate)])].map((m) => [c, m] as const));
  const listas = await emLotes(pedidos, 6, ([c, m]) => lerMes(c, m).catch(() => []));
  return listas.flat().flatMap((p): Jogo[] => {
    if (p.inicio < de || p.inicio > ate || p.estado === "outro" || !p.times) return [];
    // A prévia não carrega imagens de fora: ali fica a inicial do time.
    const [casa, fora] = p.times.map((t, i): Time => ({ nome: t.nome, oficial: i ? p.fora : p.casa, cor: t.cor ?? "#3a3a3a", escudo: previa ? undefined : t.escudo }));
    return [{
      id: `${p.competicao}|${p.casa}|${p.fora}|${p.inicio}`,
      competicao: p.competicao,
      modalidade: EXTRAS[p.competicao].modalidade,
      inicio: p.inicio,
      aDefinir: !p.horaCerta || undefined,
      casa,
      fora,
      local: p.local,
      selo: p.fase,
      placar: p.estado === "fim" ? p.placar : undefined,
      extra: true,
    }];
  });
}
