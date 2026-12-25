import { FONTE } from "./dados";

const ETAPAS = [
  { fase: "Fase de grupos", datas: "24 jun a 8 jul", sobram: 16, texto: "São 32 seleções em oito grupos. Cada uma joga três vezes: vitória vale 3 pontos, empate vale 1. As duas primeiras de cada grupo avançam e as outras voltam para casa." },
  { fase: "Oitavas", datas: "10 a 13 jul", sobram: 8, texto: "Começa o mata-mata: quem perde sai. A 1ª de um grupo enfrenta a 2ª de outro, já definido no regulamento. A 1ª do A pega a 2ª do B, e a 1ª do B pega a 2ª do A." },
  { fase: "Quartas", datas: "16 e 17 jul", sobram: 4, texto: "As oito que restaram jogam em Belo Horizonte, Rio, São Paulo e Fortaleza." },
  { fase: "Semifinais", datas: "20 e 21 jul", sobram: 2, texto: "Uma em São Paulo, outra no Maracanã. As perdedoras disputam o 3º lugar no dia 24, em São Paulo." },
  { fase: "Final", datas: "25 jul, 16h", sobram: 1, texto: "No Maracanã. Duas seleções do mesmo grupo só podem se reencontrar aqui." },
];

const DESEMPATE = [
  "Pontos nos jogos entre as empatadas",
  "Saldo de gols nesses jogos",
  "Gols marcados nesses jogos",
  "Saldo de gols no grupo inteiro",
  "Gols marcados no grupo inteiro",
  "Menos cartões",
  "Posição no ranking da Fifa",
];

export function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como" className="textura">
      <div className="conteiner py-14">
        <h2 id="titulo-como" className="titulo-secao text-[clamp(2rem,3.6vw,3.25rem)]!">Como funciona</h2>
        <ol className="mt-7 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {ETAPAS.map((e) => (
            <li key={e.fase} className="border-t-4 border-amarelo pt-4">
              <h3 className="inclinado font-impacto text-2xl uppercase leading-tight">{e.fase}</h3>
              <p className="text-sm text-cinza">{e.datas}</p>
              <p className="mt-3 text-[0.9375rem] text-branco/90">{e.texto}</p>
              <p className="mt-4 flex items-baseline gap-2">
                <span className="numeros font-impacto text-5xl text-amarelo">{e.sobram}</span>
                <span className="text-sm">{e.sobram === 1 ? "campeã" : "seguem"}</span>
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-11 grid gap-x-14 gap-y-8 border-t border-branco/15 pt-8 lg:grid-cols-2">
          <div>
            <h3 className="manchete text-2xl">Se houver empate em pontos no grupo</h3>
            <p className="mt-1 text-branco/85">Os critérios valem nesta ordem:</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 marker:font-bold marker:text-amarelo">
              {DESEMPATE.map((d) => <li key={d}>{d}</li>)}
            </ol>
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="manchete text-2xl">Se houver empate no mata-mata</h3>
              <p className="mt-1 max-w-[56ch] text-branco/85">Prorrogação de 30 minutos. Se continuar igual, a vaga sai nos pênaltis.</p>
            </div>
            <div>
              <h3 className="manchete text-2xl">As três vagas em aberto</h3>
              <p className="mt-1 max-w-[56ch] text-branco/85">
                Áustria ou El Salvador, Venezuela ou África do Sul e Haiti ou Gana se enfrentam na repescagem de 2027. Por isso aparecem com duas bandeiras.
              </p>
            </div>
            <p className="text-sm text-cinza">
              Grupos sorteados em 11 de dezembro de 2026. Horários de Brasília, que ainda podem mudar. Fonte:{" "}
              <a href={FONTE.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-branco">{FONTE.nome}</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
