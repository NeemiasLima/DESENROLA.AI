/**
 * Classificações completas, conferidas em 25/12/2026. Formato, igual ao do painel:
 * "## " abre um grupo, "# " dá nome às colunas e cada linha é um time.
 */
export const PREMIER_LEAGUE = `
# Time | Pts | J | V | E | D | GP | GC | SG
Arsenal | 37 | 16 | 11 | 4 | 1 | 28 | 14 | 14
Manchester City | 31 | 16 | 9 | 4 | 3 | 32 | 21 | 11
Brighton | 30 | 16 | 9 | 3 | 4 | 32 | 11 | 21
Liverpool | 29 | 16 | 8 | 5 | 3 | 23 | 16 | 7
Leeds | 27 | 16 | 7 | 6 | 3 | 22 | 12 | 10
Brentford | 25 | 16 | 6 | 7 | 3 | 29 | 17 | 12
Aston Villa | 25 | 16 | 6 | 7 | 3 | 29 | 23 | 6
Newcastle | 25 | 16 | 7 | 4 | 5 | 25 | 21 | 4
Hull City | 24 | 16 | 6 | 6 | 4 | 22 | 16 | 6
Chelsea | 23 | 16 | 7 | 2 | 7 | 30 | 29 | 1
Bournemouth | 23 | 16 | 6 | 5 | 5 | 22 | 22 | 0
Tottenham | 20 | 16 | 5 | 5 | 6 | 17 | 17 | 0
Nottingham Forest | 18 | 16 | 4 | 6 | 6 | 17 | 21 | -4
Everton | 18 | 16 | 4 | 6 | 6 | 18 | 23 | -5
Coventry | 16 | 16 | 5 | 1 | 10 | 17 | 34 | -17
Sunderland | 14 | 16 | 3 | 5 | 8 | 14 | 25 | -11
Fulham | 13 | 16 | 2 | 7 | 7 | 15 | 23 | -8
Crystal Palace | 12 | 16 | 3 | 3 | 10 | 22 | 38 | -16
Ipswich | 12 | 16 | 3 | 3 | 10 | 18 | 35 | -17
Manchester United | 11 | 16 | 2 | 5 | 9 | 21 | 35 | -14`;

/** Calculada a partir dos 108 jogos das seis primeiras rodadas. */
export const CHAMPIONS = `
# Time | Pts | J | V | E | D | GP | GC | SG
Real Madrid | 18 | 6 | 6 | 0 | 0 | 22 | 10 | 12
Barcelona | 15 | 6 | 5 | 0 | 1 | 20 | 8 | 12
PSG | 14 | 6 | 4 | 2 | 0 | 23 | 8 | 15
Como | 13 | 6 | 4 | 1 | 1 | 20 | 6 | 14
Betis | 13 | 6 | 4 | 1 | 1 | 10 | 6 | 4
Dortmund | 13 | 6 | 4 | 1 | 1 | 10 | 7 | 3
Liverpool | 12 | 6 | 4 | 0 | 2 | 18 | 12 | 6
Sporting | 11 | 6 | 3 | 2 | 1 | 10 | 6 | 4
Arsenal | 11 | 6 | 3 | 2 | 1 | 11 | 8 | 3
Aston Villa | 10 | 6 | 3 | 1 | 2 | 13 | 8 | 5
Man. City | 10 | 6 | 3 | 1 | 2 | 15 | 11 | 4
Galatasaray | 10 | 6 | 3 | 1 | 2 | 12 | 12 | 0
Inter de Milão | 9 | 6 | 3 | 0 | 3 | 11 | 8 | 3
Porto | 9 | 6 | 3 | 0 | 3 | 9 | 8 | 1
Club Brugge | 9 | 6 | 3 | 0 | 3 | 12 | 12 | 0
Villarreal | 9 | 6 | 3 | 0 | 3 | 13 | 16 | -3
Fenerbahçe | 9 | 6 | 2 | 3 | 1 | 9 | 13 | -4
Bayern | 8 | 6 | 2 | 2 | 2 | 16 | 12 | 4
Atlético de Madrid | 8 | 6 | 2 | 2 | 2 | 7 | 6 | 1
Man. United | 8 | 6 | 2 | 2 | 2 | 11 | 11 | 0
Shakhtar | 7 | 6 | 2 | 1 | 3 | 7 | 5 | 2
LASK | 7 | 6 | 2 | 1 | 3 | 12 | 12 | 0
Stuttgart | 7 | 6 | 2 | 1 | 3 | 7 | 7 | 0
Viking | 7 | 6 | 2 | 1 | 3 | 12 | 14 | -2
Napoli | 7 | 6 | 2 | 1 | 3 | 10 | 14 | -4
RB Leipzig | 7 | 6 | 2 | 1 | 3 | 9 | 13 | -4
Lille | 7 | 6 | 2 | 1 | 3 | 7 | 11 | -4
Bodø/Glimt | 7 | 6 | 2 | 1 | 3 | 5 | 13 | -8
Roma | 6 | 6 | 1 | 3 | 2 | 12 | 10 | 2
Lens | 6 | 6 | 2 | 0 | 4 | 9 | 19 | -10
PSV | 5 | 6 | 1 | 2 | 3 | 5 | 10 | -5
Slavia Praga | 4 | 6 | 1 | 1 | 4 | 10 | 13 | -3
AEK Atenas | 4 | 6 | 1 | 1 | 4 | 8 | 15 | -7
Feyenoord | 3 | 6 | 1 | 0 | 5 | 6 | 15 | -9
Sabah | 3 | 6 | 1 | 0 | 5 | 7 | 18 | -11
Slovan Bratislava | 0 | 6 | 0 | 0 | 6 | 1 | 22 | -21
`;

export const LALIGA = `
# Time | Pts | J | V | E | D | GP | GC | SG
Barcelona | 51 | 18 | 17 | 0 | 1 | 71 | 18 | 53
Real Madrid | 43 | 18 | 14 | 1 | 3 | 47 | 14 | 33
Atlético de Madrid | 38 | 18 | 12 | 2 | 4 | 39 | 22 | 17
Betis | 31 | 17 | 9 | 4 | 4 | 29 | 25 | 4
Sevilla | 29 | 17 | 8 | 5 | 4 | 32 | 23 | 9
Athletic Bilbao | 27 | 17 | 7 | 6 | 4 | 28 | 18 | 10
Villarreal | 27 | 17 | 8 | 3 | 6 | 29 | 21 | 8
Real Sociedad | 25 | 18 | 8 | 1 | 9 | 28 | 37 | -9
Alavés | 24 | 17 | 6 | 6 | 5 | 27 | 24 | 3
Espanyol | 21 | 17 | 5 | 6 | 6 | 19 | 17 | 2
Rayo Vallecano | 21 | 17 | 6 | 3 | 8 | 21 | 32 | -11
Racing | 21 | 17 | 6 | 3 | 8 | 25 | 40 | -15
La Coruña | 19 | 17 | 4 | 7 | 6 | 20 | 27 | -7
Osasuna | 19 | 17 | 5 | 4 | 8 | 17 | 32 | -15
Valencia | 17 | 17 | 4 | 5 | 8 | 15 | 25 | -10
Getafe | 16 | 17 | 4 | 4 | 9 | 9 | 26 | -17
Celta | 14 | 17 | 2 | 8 | 7 | 14 | 21 | -7
Levante | 13 | 17 | 2 | 7 | 8 | 22 | 31 | -9
Elche | 12 | 17 | 2 | 6 | 9 | 17 | 28 | -11
Málaga | 5 | 17 | 0 | 5 | 12 | 15 | 43 | -28`;

export const BRASILEIRAO = `
# Time | Pts | J | V | E | D | GP | GC | SG
Flamengo | 82 | 38 | 24 | 10 | 4 | 76 | 33 | 43
Palmeiras | 75 | 38 | 21 | 12 | 5 | 65 | 30 | 35
Cruzeiro | 72 | 38 | 22 | 6 | 10 | 63 | 52 | 11
Fluminense | 63 | 38 | 18 | 9 | 11 | 58 | 45 | 13
Bahia | 60 | 38 | 16 | 12 | 10 | 54 | 48 | 6
Athletico-PR | 58 | 38 | 16 | 10 | 12 | 57 | 51 | 6
Santos | 56 | 38 | 15 | 11 | 12 | 58 | 53 | 5
Bragantino | 53 | 38 | 15 | 8 | 15 | 48 | 43 | 5
Vasco | 53 | 38 | 15 | 8 | 15 | 52 | 52 | 0
Atlético-MG | 52 | 38 | 14 | 10 | 14 | 46 | 45 | 1
São Paulo | 49 | 38 | 13 | 10 | 15 | 44 | 43 | 1
Corinthians | 47 | 38 | 12 | 11 | 15 | 47 | 44 | 3
Coritiba | 47 | 38 | 12 | 11 | 15 | 44 | 55 | -11
Vitória | 44 | 38 | 12 | 8 | 18 | 44 | 60 | -16
Mirassol | 44 | 38 | 11 | 11 | 16 | 42 | 50 | -8
Grêmio | 44 | 38 | 11 | 11 | 16 | 42 | 50 | -8
Botafogo | 43 | 38 | 11 | 10 | 17 | 48 | 64 | -16
Internacional | 41 | 38 | 10 | 11 | 17 | 44 | 52 | -8
Remo | 32 | 38 | 7 | 11 | 20 | 42 | 67 | -25
Chapecoense | 25 | 38 | 5 | 10 | 23 | 37 | 74 | -37`;

export const FORMULA_1 = `
## Pilotos
# Piloto | Pts | Equipe
Kimi Antonelli | 442 | Mercedes
Max Verstappen | 341 | Red Bull
George Russell | 294 | Mercedes
Lando Norris | 284 | McLaren
Lewis Hamilton | 283 | Ferrari
Charles Leclerc | 262 | Ferrari
Oscar Piastri | 200 | McLaren
Isack Hadjar | 130 | Red Bull
Liam Lawson | 91 | Racing Bulls
Pierre Gasly | 54 | Alpine
Arvid Lindblad | 38 | Racing Bulls
Franco Colapinto | 35 | Alpine
Oliver Bearman | 24 | Haas
Gabriel Bortoleto | 15 | Audi
Nico Hülkenberg | 14 | Audi
Carlos Sainz | 11 | Williams
Esteban Ocon | 7 | Haas
Fernando Alonso | 7 | Aston Martin
Alexander Albon | 5 | Williams
Yuki Tsunoda | 1 | Racing Bulls
Ryo Hirakawa | 1 | Haas
Lance Stroll | 0 | Aston Martin
Valtteri Bottas | 0 | Cadillac
Sergio Pérez | 0 | Cadillac
Rafael Câmara | 0 | Haas
## Equipes
# Equipe | Pts
Mercedes | 736
Ferrari | 545
Red Bull | 485
McLaren | 484
Racing Bulls | 116
Alpine | 89
Haas | 32
Audi | 29
Williams | 16
Aston Martin | 7
Cadillac | 0`;

export const NBA = `
## Conferência Leste
# Time | V | D | Aprov. | Atrás
Boston Celtics | 22 | 8 | 73% | 0,0
Miami Heat | 20 | 10 | 67% | 2,0
Philadelphia 76ers | 19 | 11 | 63% | 3,0
Atlanta Hawks | 18 | 11 | 62% | 3,5
Detroit Pistons | 17 | 13 | 57% | 5,0
Orlando Magic | 15 | 14 | 52% | 6,5
New York Knicks | 15 | 15 | 50% | 7,0
Cleveland Cavaliers | 14 | 17 | 45% | 8,5
Chicago Bulls | 13 | 17 | 43% | 9,0
Indiana Pacers | 13 | 17 | 43% | 9,0
Toronto Raptors | 12 | 18 | 40% | 10,0
Charlotte Hornets | 11 | 18 | 38% | 10,5
Brooklyn Nets | 11 | 19 | 37% | 11,0
Washington Wizards | 11 | 20 | 35% | 11,5
Milwaukee Bucks | 5 | 27 | 16% | 18,0
## Conferência Oeste
# Time | V | D | Aprov. | Atrás
San Antonio Spurs | 26 | 6 | 81% | 0,0
Los Angeles Lakers | 23 | 7 | 77% | 2,0
Houston Rockets | 22 | 8 | 73% | 3,0
Minnesota Timberwolves | 21 | 10 | 68% | 4,5
Memphis Grizzlies | 21 | 11 | 66% | 5,0
Dallas Mavericks | 18 | 11 | 62% | 6,5
Denver Nuggets | 16 | 12 | 57% | 8,0
Portland Trail Blazers | 17 | 13 | 57% | 8,0
Oklahoma City Thunder | 16 | 14 | 53% | 9,0
Golden State Warriors | 15 | 15 | 50% | 10,0
Phoenix Suns | 15 | 15 | 50% | 10,0
Utah Jazz | 8 | 23 | 26% | 17,5
New Orleans Pelicans | 8 | 24 | 25% | 18,0
Los Angeles Clippers | 6 | 23 | 21% | 18,5
Sacramento Kings | 4 | 25 | 14% | 20,5`;

export const SUPERLIGA = `
# Time | Pts | V | D
Sesi Bauru | 26 | 9 | 2
Vôlei Renata | 25 | 9 | 2
Praia Clube | 24 | 9 | 2
Sada Cruzeiro | 24 | 8 | 3
Itambé Minas | 23 | 8 | 3
Suzano | 17 | 6 | 5
São José | 15 | 5 | 6
Monte Carmelo | 13 | 4 | 7
Montes Claros | 10 | 2 | 9
Guarulhos | 9 | 3 | 8
Norde | 8 | 2 | 9
Goiás Vôlei | 4 | 1 | 10`;

export const GOLS_PREMIER_LEAGUE = `
Erling Haaland | Manchester City | 15 | haaland-2026.webp
Dominic Calvert-Lewin | Leeds | 10 | calvertlewin.webp
Nicolas Jackson | Aston Villa | 9 | jackson-2026.webp
Alysson | Aston Villa | 8 | alysson-2026.webp
Harvey Barnes | Newcastle | 8 | barnes-clube.webp
Thierno Barry | Everton | 7 | barry-2026.webp
Bruno Fernandes | Manchester United | 7 | bruno.webp
Alexander Isak | Liverpool | 7 | isak-2026.webp
Oli McBurnie | Hull City | 7 | mcburnie.webp
Evanilson | Bournemouth | 6 | evanilson-clube.webp`;

export const GOLS_LALIGA = `
Raphinha | Barcelona | 24 | raphinha-2026.webp
Kylian Mbappé | Real Madrid | 17 | mbappe-26.webp
Yassir Zabiri | Racing | 13 | zabiri-2026.webp
Lamine Yamal | Barcelona | 12 | yamal-2026.webp
Ante Budimir | Osasuna | 10 | budimir-2026.webp
Fermín López | Barcelona | 10 | fermin-2026.webp
Roberto Fernández | Espanyol | 9 | roberto-2026.webp
Adrián Niño | Málaga | 9 | nino-2026.webp
Lucas Boyé | Alavés | 8 | boye-rosto.webp
Álex Grimaldo | Atlético de Madrid | 8 | grimaldo-2026.webp`;

export const GOLS_BRASILEIRAO = `
Pedro | Flamengo | 21 | pedro-2026.webp
Kevin Viveros | Athletico-PR | 21 | viveros-2026.webp
Gabriel Barbosa | Santos | 16 | gabigol-2026.webp
Kaio Jorge | Cruzeiro | 16 | kaiojorge-2026.webp
Samuel Lino | Flamengo | 14 | samuellino-2026.webp
Renê | Vitória | 13 | rene-2026.webp
Jonathan Calleri | São Paulo | 12 | calleri-2026.webp
Matheus Pereira | Cruzeiro | 11 | matheuspereira-2026.webp
Carlos Vinícius | Grêmio | 11 | carlosvinicius-2026.webp
Luciano Juba | Bahia | 11 | juba-2026.webp`;

export const GOLS_CHAMPIONS = `
Kylian Mbappé | Real Madrid | 8 | mbappe-26.webp
Anastasios Douvikas | Como | 6 | douvikas-2026.webp
Erling Haaland | Manchester City | 6 | haaland-2026.webp
Luis Suárez | Sporting | 6 | suarez-2026.webp
Nicolò Tresoldi | Club Brugge | 6 | tresoldi-2026.webp
Raphinha | Barcelona | 5 | raphinha-2026.webp
Serhou Guirassy | Borussia Dortmund | 5 | guirassy-2026.webp
Donyell Malen | Roma | 5 | malen-2026.webp
Ousmane Dembélé | PSG | 4 | dembele-franca.webp
Harry Kane | Bayern | 4 | kane-clube.webp`;

export const CESTINHAS_NBA = `
Luka Dončić | Lakers | 36.0 | doncic-2026.webp
Victor Wembanyama | Spurs | 31.6 | wembanyama.webp
Shai Gilgeous-Alexander | Thunder | 30.5 | sga-2026.webp
Jayson Tatum | Celtics | 27.7 | tatum-2026.webp
Giannis Antetokounmpo | Heat | 27.4 | giannis-2026.webp
Cooper Flagg | Mavericks | 27.1 | flagg-2026.webp
Devin Booker | Suns | 26.5 | booker-2026.webp
Jamal Murray | Nuggets | 26.1 | murray-2026.webp
Jalen Brunson | Knicks | 25.5 | brunson-2026.webp
Austin Reaves | Lakers | 25.1 | reaves-2026.webp`;

export const VITORIAS_F1 = `
Kimi Antonelli | Mercedes | 10 | antonelli.webp
Max Verstappen | Red Bull | 5 | verstappen-2026.webp
George Russell | Mercedes | 3 | russell-2026.webp
Lando Norris | McLaren | 3 | norris-2026.webp
Lewis Hamilton | Ferrari | 1 | hamilton-clube.webp
Charles Leclerc | Ferrari | 1 | leclerc-clube.webp`;

export const PONTOS_SUPERLIGA = `
Douglas Souza | Vôlei Renata | 149 | douglas-2026.webp
Oppenkoski | Sada Cruzeiro | 119 | oppenkoski-2026.webp
Bruno Lima | Vôlei Renata | 117 | brunolima-2026.webp`;

export const GOLS_COPINHA = `
Jhuan Nunes | Bragantino | 6 | jhuan-2026.webp
Paulinho | São Paulo | 6 | paulinho-2026.webp`;

export const GOLS_COPA_FEMININA = `
Hinata Miyazawa | Japão | 5 | miyazawa.webp
Kadidiatou Diani | França | 4 | diani.webp
Jill Roord | Países Baixos | 4 | roord.webp
Alexandra Popp | Alemanha | 4 | popp.webp
Amanda Ilestedt | Suécia | 4 | ilestedt.webp`;

export const GOLS_PAULISTA = `
Robson | Novorizontino | 7 | robson-2026.webp
Flaco López | Palmeiras | 6 | flaco.webp
Rômulo | Novorizontino | 5 | romulo-2026.webp
Jonathan Calleri | São Paulo | 5 | calleri-2026.webp
Carlão | Noroeste | 4 | carlao-2026.webp
Gabriel Barbosa | Santos | 4 | gabigol-2026.webp
Gabriel Poveda | Primavera | 4 | poveda-2026.webp`;

export const GOLS_CARIOCA = `
Pedro | Flamengo | 6 | pedro-2026.webp
Patryck Ferreira | Bangu | 6 | patryck-2026.webp
Kevin Serna | Fluminense | 5 | serna-2026.webp
Léo Rafael | Nova Iguaçu | 5 | leorafael-2026.webp`;

export const GOLS_MINEIRO = `
Kaio Jorge | Cruzeiro | 7 | kaiojorge-2026.webp
Gabriel Rossetto | North | 5 | rossetto-2026.webp
Gabriel Moysés | URT | 5 | moyses-2026.webp`;

export const GOLS_GAUCHO = `
Wellisson | Avenida | 6 | wellisson-2026.webp
Fabinho Polhão | Monsoon | 6 | fabinho-2026.webp`;

export const GOLS_PARANAENSE = `
Chiqueti | Athletico-PR | 5 | chiqueti-2026.webp
Bruno Santos | Londrina | 5 | brunosantos-2026.webp
Lucas Alves | Foz do Iguaçu | 5 | lucasalves-2026.webp`;

export const GOLS_BAIANO = `
Tiago Recife | Jequié | 7 | tiago-2026.webp`;

export const GOLS_CEARENSE = `
Vina | Ceará | 6 | vina-2026.webp
Felipe Hulk | Maranguape | 5 | hulk-2026.webp
Bareiro | Fortaleza | 4 | bareiro-2026.webp`;

export const GOLS_GOIANO = `
Dellatorre | Vila Nova | 7 | dellatorre-2026.webp`;

export const COPA_2026 = `
## Grupo A
# Seleção | Pts | J | V | E | D | GP | GC | SG
México | 9 | 3 | 3 | 0 | 0 | 6 | 0 | 6
África do Sul | 4 | 3 | 1 | 1 | 1 | 2 | 3 | -1
Coreia do Sul | 3 | 3 | 1 | 0 | 2 | 2 | 3 | -1
Tchéquia | 1 | 3 | 0 | 1 | 2 | 2 | 6 | -4
## Grupo B
# Seleção | Pts | J | V | E | D | GP | GC | SG
Suíça | 7 | 3 | 2 | 1 | 0 | 7 | 3 | 4
Canadá | 4 | 3 | 1 | 1 | 1 | 8 | 3 | 5
Bósnia | 4 | 3 | 1 | 1 | 1 | 5 | 6 | -1
Catar | 1 | 3 | 0 | 1 | 2 | 2 | 10 | -8
## Grupo C
# Seleção | Pts | J | V | E | D | GP | GC | SG
Brasil | 7 | 3 | 2 | 1 | 0 | 7 | 1 | 6
Marrocos | 7 | 3 | 2 | 1 | 0 | 6 | 3 | 3
Escócia | 3 | 3 | 1 | 0 | 2 | 1 | 4 | -3
Haiti | 0 | 3 | 0 | 0 | 3 | 2 | 8 | -6
## Grupo D
# Seleção | Pts | J | V | E | D | GP | GC | SG
Estados Unidos | 6 | 3 | 2 | 0 | 1 | 8 | 4 | 4
Austrália | 4 | 3 | 1 | 1 | 1 | 2 | 2 | 0
Paraguai | 4 | 3 | 1 | 1 | 1 | 2 | 4 | -2
Turquia | 3 | 3 | 1 | 0 | 2 | 3 | 5 | -2
## Grupo E
# Seleção | Pts | J | V | E | D | GP | GC | SG
Alemanha | 6 | 3 | 2 | 0 | 1 | 10 | 4 | 6
Costa do Marfim | 6 | 3 | 2 | 0 | 1 | 4 | 2 | 2
Equador | 4 | 3 | 1 | 1 | 1 | 2 | 2 | 0
Curaçao | 1 | 3 | 0 | 1 | 2 | 1 | 9 | -8
## Grupo F
# Seleção | Pts | J | V | E | D | GP | GC | SG
Países Baixos | 7 | 3 | 2 | 1 | 0 | 10 | 4 | 6
Japão | 5 | 3 | 1 | 2 | 0 | 7 | 3 | 4
Suécia | 4 | 3 | 1 | 1 | 1 | 7 | 7 | 0
Tunísia | 0 | 3 | 0 | 0 | 3 | 2 | 12 | -10
## Grupo G
# Seleção | Pts | J | V | E | D | GP | GC | SG
Bélgica | 5 | 3 | 1 | 2 | 0 | 6 | 2 | 4
Egito | 5 | 3 | 1 | 2 | 0 | 5 | 3 | 2
Irã | 3 | 3 | 0 | 3 | 0 | 3 | 3 | 0
Nova Zelândia | 1 | 3 | 0 | 1 | 2 | 4 | 10 | -6
## Grupo H
# Seleção | Pts | J | V | E | D | GP | GC | SG
Espanha | 7 | 3 | 2 | 1 | 0 | 5 | 0 | 5
Cabo Verde | 3 | 3 | 0 | 3 | 0 | 2 | 2 | 0
Uruguai | 2 | 3 | 0 | 2 | 1 | 3 | 4 | -1
Arábia Saudita | 2 | 3 | 0 | 2 | 1 | 1 | 5 | -4
## Grupo I
# Seleção | Pts | J | V | E | D | GP | GC | SG
França | 9 | 3 | 3 | 0 | 0 | 10 | 2 | 8
Noruega | 6 | 3 | 2 | 0 | 1 | 8 | 7 | 1
Senegal | 3 | 3 | 1 | 0 | 2 | 8 | 6 | 2
Iraque | 0 | 3 | 0 | 0 | 3 | 1 | 12 | -11
## Grupo J
# Seleção | Pts | J | V | E | D | GP | GC | SG
Argentina | 9 | 3 | 3 | 0 | 0 | 8 | 1 | 7
Áustria | 4 | 3 | 1 | 1 | 1 | 6 | 6 | 0
Argélia | 4 | 3 | 1 | 1 | 1 | 5 | 7 | -2
Jordânia | 0 | 3 | 0 | 0 | 3 | 3 | 8 | -5
## Grupo K
# Seleção | Pts | J | V | E | D | GP | GC | SG
Colômbia | 7 | 3 | 2 | 1 | 0 | 4 | 1 | 3
Portugal | 5 | 3 | 1 | 2 | 0 | 6 | 1 | 5
RD Congo | 4 | 3 | 1 | 1 | 1 | 4 | 3 | 1
Uzbequistão | 0 | 3 | 0 | 0 | 3 | 2 | 11 | -9
## Grupo L
# Seleção | Pts | J | V | E | D | GP | GC | SG
Inglaterra | 7 | 3 | 2 | 1 | 0 | 6 | 2 | 4
Croácia | 6 | 3 | 2 | 0 | 1 | 5 | 5 | 0
Gana | 4 | 3 | 1 | 1 | 1 | 2 | 2 | 0
Panamá | 0 | 3 | 0 | 0 | 3 | 0 | 4 | -4`;

export const GOLS_COPA_2026 = `
Kylian Mbappé | França | 10 | mbappe-franca.webp
Lionel Messi | Argentina | 8 | messi-26.webp
Jude Bellingham | Inglaterra | 7 | bellingham-26.webp
Erling Haaland | Noruega | 7 | haaland-noruega.webp
Ousmane Dembélé | França | 6 | dembele-franca.webp
Harry Kane | Inglaterra | 6 | kane-inglaterra.webp
Mikel Oyarzabal | Espanha | 5 | oyarzabal-26.webp
Vinícius Júnior | Brasil | 4 | vinijr-26.webp
Julián Quiñones | México | 4 | quinones-2026.webp
Ismaïla Sarr | Senegal | 4 | sarr-26.webp`;

/** Fotos de quem pode entrar nas listas automáticas. Sem número: não aparece em nenhuma tabela. */
export const OUTRAS_FOTOS = `
Morgan Rogers | Chelsea | | rogers-2026.webp
Vinícius Júnior | Real Madrid | | vinijr-26.webp
Mikel Oyarzabal | Real Sociedad | | oyarzabal-26.webp
Jude Bellingham | Real Madrid | | bellingham-26.webp
Ismaïla Sarr | Crystal Palace | | sarr-26.webp
Georges Mikautadze | Villarreal | | mikautadze-2026.webp
Alexey Batrakov | Galatasaray | | batrakov-2026.webp`;
