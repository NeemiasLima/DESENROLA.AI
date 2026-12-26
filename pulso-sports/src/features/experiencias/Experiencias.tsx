import Image from "next/image";
import { Relevo } from "./Relevo";

type Experiencia = {
  href: string;
  nome: string;
  frase: string;
  chamada: string;
  fundo: string;
  /** Cor da experiência: véu da foto, filete e etiqueta. */
  cor: string;
  posicao?: string;
  /** Recorte sem fundo que salta da capa. */
  frente?: { src: string; className: string };
  className: string;
  grande?: boolean;
};

const EXPERIENCIAS: Experiencia[] = [
  {
    href: "/competicoes/copa-feminina-2027",
    nome: "Copa Feminina em 3D",
    frase: "Gire os grupos, simule o mata-mata e leve o Brasil até a final no Maracanã.",
    chamada: "Jogar a simulação",
    fundo: "/imagens/selecao/rio.webp",
    cor: "#0b7a3a",
    frente: { src: "/imagens/selecao/geyse.webp", className: "right-[-2%] bottom-0 h-[88%] w-[62%] lg:h-[96%] lg:w-[50%]" },
    className: "sm:col-span-2 lg:col-span-7 lg:row-span-2",
    grande: true,
  },
  {
    href: "/competicoes/copa-2026",
    nome: "Copa de 2026",
    frase: "Os 104 jogos, do primeiro grupo ao título da Espanha.",
    chamada: "Rever a Copa",
    fundo: "/imagens/competicoes/copa-2026.webp",
    cor: "#b80f2e",
    className: "sm:col-span-2 lg:col-span-5",
  },
  {
    href: "/artilharia",
    nome: "Artilheiros",
    frase: "Quem decide em cada liga, do Brasileirão à NBA.",
    chamada: "Ver os goleadores",
    fundo: "/imagens/jogadores/haaland-2026-largo.webp",
    cor: "#1f6fa8",
    posicao: "50% 12%",
    className: "lg:col-span-5",
  },
  {
    href: "/competicoes/copa-2026#historia",
    nome: "História da Copa masculina",
    frase: "De 1930 a 2026: 23 edições e as oito campeãs em um corredor 3D.",
    chamada: "Entrar no corredor",
    fundo: "/imagens/competicoes/copa-2026.webp",
    cor: "#1c5a8a",
    className: "lg:col-span-6",
  },
  {
    href: "/competicoes/copa-feminina-2027#historia",
    nome: "História da Copa feminina",
    frase: "De 1991 a 2023: nove edições e as cinco campeãs.",
    chamada: "Entrar no corredor",
    fundo: "/imagens/historia/2023.webp",
    cor: "#8a6a00",
    className: "lg:col-span-6",
  },
  {
    href: "/competicoes/formula-1",
    nome: "Fórmula 1",
    frase: "A temporada de Antonelli e o calendário de 2027.",
    chamada: "Ir para a pista",
    fundo: "/imagens/noticias/antonelli.webp",
    cor: "#0b7d70",
    posicao: "50% 30%",
    className: "lg:col-span-6",
  },
  {
    href: "/jogos",
    nome: "Central de jogos",
    frase: "Todas as partidas do ano, por dia e campeonato.",
    chamada: "Abrir o calendário",
    fundo: "/imagens/competicoes/paranaense.webp",
    cor: "#7a1220",
    className: "lg:col-span-6",
  },
];

/** As atrações do Pulso: cada uma com capa, cor e entrada próprias. */
export function Experiencias() {
  return (
    <section aria-labelledby="titulo-experiencias" className="textura">
      <div className="secao conteiner">
        <h2 id="titulo-experiencias" className="titulo-secao">Experiências</h2>
        <p className="mt-2 max-w-[56ch] text-lg text-branco/80">Entre no jogo: simulações, arquivos e números para explorar.</p>
        <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
          {EXPERIENCIAS.map((e) => (
            <li key={e.nome} className={`surge flex ${e.className}`}>
              <Relevo
                href={e.href}
                style={{ "--cor": e.cor } as React.CSSProperties}
                className={`group relative isolate flex w-full items-end bg-grafite ${e.grande ? "min-h-[27rem] lg:min-h-[41rem]" : "min-h-[19rem]"}`}
              >
                <span className="absolute inset-0 -z-10 overflow-hidden">
                  <Image src={e.fundo} alt="" fill sizes={e.grande ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, 100vw"} style={{ objectPosition: e.posicao }} className="relevo-fundo object-cover" />
                  <span className="absolute inset-0 bg-[linear-gradient(15deg,color-mix(in_srgb,var(--cor)_55%,#080808)_8%,color-mix(in_srgb,var(--cor)_45%,transparent)_48%,transparent_80%)]" />
                  <span className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-preto/90 to-transparent" />
                </span>
                {e.frente && (
                  <span className={`relevo-frente pointer-events-none absolute -z-10 ${e.frente.className}`}>
                    <Image src={e.frente.src} alt="" fill sizes="(min-width: 1024px) 30vw, 60vw" className="object-contain object-bottom" />
                    <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-preto/85 to-transparent lg:hidden" />
                  </span>
                )}
                <span className={`block ${e.grande ? "max-w-[34rem] p-6 sm:p-10" : "p-5 sm:p-7"}`}>
                  <span className={`inclinado block font-impacto uppercase leading-[1.12] ${e.grande ? "text-[clamp(2.75rem,5.6vw,5.5rem)]" : "text-[clamp(2rem,3vw,2.75rem)]"}`}>{e.nome}</span>
                  <span className={`mt-2 block text-branco/90 ${e.grande ? "max-w-[36ch] sm:text-lg" : "max-w-[34ch]"}`}>{e.frase}</span>
                  <span className="relevo-chamada mt-4 inline-block font-interface text-sm font-bold">{e.chamada}</span>
                </span>
              </Relevo>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
