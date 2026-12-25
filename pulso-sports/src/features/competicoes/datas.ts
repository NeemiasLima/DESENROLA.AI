/** Datas já marcadas que ainda não têm confronto, por competição. */
export type DataMarcada = { quando: string; nome: string; detalhe?: string };
export type Agenda = { titulo: string; datas: DataMarcada[]; fonte: { nome: string; url: string } };

const lista = (texto: string): DataMarcada[] =>
  texto.trim().split("\n").map((l) => {
    const [quando, nome, detalhe] = l.split("|").map((p) => p.trim());
    return { quando, nome, detalhe: detalhe || undefined };
  });

/** Conferidas em 25/12/2026. */
export const AGENDA: Record<string, Agenda> = {
  "champions-league": {
    titulo: "Datas do mata-mata",
    datas: lista(`
29 jan | Sorteio dos playoffs
16 a 24 fev | Playoffs | Ida em 16 e 17, volta em 23 e 24
26 fev | Sorteio das oitavas
9 a 17 mar | Oitavas de final | Ida em 9 e 10, volta em 16 e 17
6 a 14 abr | Quartas de final | Ida em 6 e 7, volta em 13 e 14
27 abr a 5 mai | Semifinais | Ida em 27 e 28, volta em 4 e 5
5 jun | Final | Metropolitano, Madri`),
    fonte: { nome: "Wikipédia em inglês", url: "https://en.wikipedia.org/wiki/2026%E2%80%9327_UEFA_Champions_League" },
  },
  "premier-league": {
    titulo: "Próxima temporada",
    datas: lista(`
13 ago 2027 | Abertura de 2027/28 | A tabela de jogos ainda não saiu
21 mai 2028 | Última rodada de 2027/28 | Os dez jogos no mesmo horário`),
    fonte: { nome: "Premier League", url: "https://www.premierleague.com/en/news/4764695/premier-league-dates-for-202728-confirmed" },
  },
  copinha: {
    titulo: "Datas do mata-mata",
    datas: lista(`
12 e 13 jan | Segunda fase
14 e 15 jan | Terceira fase
16 e 17 jan | Oitavas de final
18 e 19 jan | Quartas de final
21 e 22 jan | Semifinais
25 jan | Final | Pacaembu, São Paulo`),
    fonte: { nome: "O Curioso do Futebol", url: "https://www.ocuriosodofutebol.com.br/2026/12/fpf-divulga-tabela-regulamento-copinha-2027.html" },
  },
  "formula-1": {
    titulo: "Calendário de 2027",
    datas: lista(`
14 mar | GP do Bahrein | Sakhir, com sprint
21 mar | GP da Arábia Saudita | Jidá
4 abr | GP da Austrália | Melbourne, com sprint
11 abr | GP do Japão | Suzuka, com sprint
18 abr | GP da China | Xangai
2 mai | GP de Miami | Miami Gardens
23 mai | GP do Canadá | Montreal, com sprint
6 jun | GP de Mônaco | Monte Carlo, com sprint
20 jun | GP de Portugal | Portimão
4 jul | GP da Grã-Bretanha | Silverstone, com sprint
11 jul | GP da Áustria | Spielberg
25 jul | GP da Bélgica | Spa-Francorchamps
1º ago | GP da Hungria | Hungaroring
5 set | GP da Itália | Monza, com sprint
12 set | GP da Espanha | Madri
26 set | GP do Azerbaijão | Baku
3 out | GP da Turquia | Istambul
10 out | GP de Singapura | Marina Bay
24 out | GP dos Estados Unidos | Austin
31 out | GP da Cidade do México | Hermanos Rodríguez
7 nov | GP de São Paulo | Interlagos, com sprint
20 nov | GP de Las Vegas | Corrida no sábado
5 dez | GP do Catar | Lusail, com sprint
12 dez | GP de Abu Dhabi | Yas Marina, com sprint`),
    fonte: { nome: "Wikipédia em inglês", url: "https://en.wikipedia.org/wiki/2027_Formula_One_World_Championship" },
  },
};
