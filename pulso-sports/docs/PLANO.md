# Pulso Sports: plano do projeto

**O esporte tem um pulso.** Plataforma de uma empresa fictícia de comunicação esportiva.

| Etapa | Situação |
|---|---|
| 1. Análise da referência | Concluída |
| 2. Identidade visual | Concluída |
| 3. Arquitetura | Concluída |
| 4. Homepage | Aprovada, com reforço esportivo no visual |
| 5. Páginas internas | Concluída |
| 6. Banco, contato e painel | Concluída, falta ligar o banco definitivo |
| 7. Revisão completa | Concluída |

## 1. Análise

A referência foi usada para entender impacto, hierarquia e ritmo. Nada da marca dela foi reaproveitado.

| O que funciona na referência | Como a Pulso resolve |
|---|---|
| Contagem regressiva antes do site | Uma linha de batimento bate uma vez e a tela se abre por ela |
| Nome gigante atrás da equipe | "PULSO" atrás de seis profissionais, em três planos com paralaxe |
| Blocos preto, branco e cor chapada | Preto, branco nos jogos, amarelo na chamada editorial |
| Jogos em faixas com as cores dos times | Escudos, estádios tingidos com as cores dos times, clarão na divisa e um jogador de cada lado no lugar da miniatura de vídeo |
| Navegação por dia e campeonato | Só os dias com jogo aparecem; abas simples por competição |

Ficaram de fora, por serem marcas da referência: o álbum de figurinhas, a serifa itálica nas palavras de destaque, o mascote e o dicionário de bordões.

## 2. Identidade

- **Logo:** paralelogramo amarelo com a batida, "PULSO" em Anton e "SPORTS" em Barlow Condensed. O símbolo sozinho serve de favicon.
- **Diagonal:** a inclinação do logo aparece nos títulos em itálico, nas três barras amarelas, nas tarjas de categoria, na emenda entre seções e atrás dos retratos.
- **Botões:** retângulos de cor chapada, com texto direto. Sem seta nem brilho. A lista de jogos usa cantos arredondados.
- **Linha do pulso:** aparece na abertura, atrás da equipe e no rodapé. Não deve virar enfeite de toda seção.

| Token | Cor | Uso |
|---|---|---|
| `preto` | `#080808` | fundo principal |
| `preto-2` | `#111111` | seções alternadas e janelas |
| `grafite` | `#1C1C1C` | programação, cards da equipe |
| `branco` | `#FFFFFF` | texto e seção de jogos |
| `cinza` | `#A0A0A0` | texto secundário sobre fundo escuro |
| `cinza-escuro` | `#5C5C5C` | texto secundário sobre branco (o cinza da marca não tem contraste ali) |
| `amarelo` | `#F5D400` | ação, "no ar" e chamada editorial |

| Fonte | Papel |
|---|---|
| Anton | títulos gigantes, horários, placares |
| Barlow Condensed | manchetes, nomes de times e programas |
| Montserrat | menu, filtros, botões, rótulos |
| Inter | textos |

**3D:** a roda dos grupos e a chave da Copa são HTML com transformações CSS, então o texto continua legível e acessível. A taça é uma foto real recortada, em um plano que balança.

**Movimento:** uma abertura por sessão (dá para pular com clique, tecla ou rolagem), paralaxe na primeira tela e entrada única dos blocos. Quem pede menos movimento no sistema recebe a página parada.

## 3. Arquitetura

```
src/
  app/          rotas, metadados, robots, sitemap, erro e 404
  config/       marca, navegação, endereço e crédito da Publikkar
  components/   ui (genéricos), marca (logo e linha), layout (cabeçalho, busca, rodapé)
  features/     abertura, noticias, jogos, competicoes, programacao, equipe, videos, artilharia, copa, chamada, contato, admin
  lib/          banco, sessão, senha, horário de Brasília, relógio, calendário, texto
```

Cada pasta de `features` tem tipos, dados de lançamento, `servico.ts` (só no servidor), regras puras quando precisa e os componentes. **Os componentes nunca importam os dados:** recebem tudo do serviço, que lê o Postgres quando existe `DATABASE_URL` e os arquivos quando não existe.

### Rotas

`/`, `/noticias`, `/noticias/[slug]`, `/categorias/[categoria]`, `/jogos`, `/competicoes`, `/competicoes/[id]`, `/artilharia`, `/programacao`, `/equipe`, `/videos`, `/sobre`, `/contato`, `/creditos`, `/admin`, `/api/contato` e `/midia/[id]`.

As páginas públicas são estáticas, refeitas a cada 5 minutos e sempre que o painel salva.

### Banco

As tabelas estão em `banco/esquema.sql`. O painel inteiro nasce de `src/features/admin/recursos.ts`: uma definição por tabela gera a lista, o formulário, a validação e o SQL.

### Segurança

- Senha com scrypt e sal próprio. Sessão de 7 dias em cookie `httpOnly`; o banco guarda só o resumo do token.
- Toda página e toda ação do painel conferem a sessão no servidor. Excluir exige papel `admin`.
- Limite de tentativas no login e de envios no contato, campo-armadilha para robôs.
- RLS ligado em todas as tabelas, sem políticas: a API pública do Supabase não lê nada. Só o servidor do site acessa.
- Imagens enviadas são regravadas em WebP, com limite de 4 MB. `/admin` fica fora dos buscadores.

## Conteúdo: o que é real e o que é fictício

**Real, conferido em 25/12/2026**

- **Jogos:** mais de 2.500, da temporada inteira. Premier League, LaLiga, Champions League e NBA vêm de [fixturedownload.com](https://fixturedownload.com), com placares; `npm run jogos` atualiza. O Brasileirão 2027 vem da [tabela básica da CBF](https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-a/a/cbf-divulga-tabela-do-campeonato-brasileiro-serie-a-2027), em `src/features/jogos/brasileirao-2027.json`: por enquanto a CBF só informa os dias possíveis de cada rodada. O jogo 330 está no PDF como rodada 34, por erro de digitação; aqui ele fica na 33. Superliga, Copinha, selos e textos estão em `src/features/jogos/cadastro.ts`.
- **Data prevista:** jogo sem dia e hora confirmados aparece como "A definir". Isso vale para rodadas que a liga ainda não detalhou.
- **Superliga e Copinha:** 132 e 192 jogos, em `superliga-2026-27.json` e `copinha-2027.json`, copiados do Flashscore em 25/12/2026. Não têm atualização automática: coloque os placares pelo painel. Seis grupos da Copinha estão sem cidade confirmada e aparecem como "Estado de São Paulo".
- **Escudos:** todos os clubes de todos os torneios têm o seu, em `public/imagens/escudos`. Os 119 da Copinha, da Superliga e da Champions vieram do Flashscore, com 100 px. São marcas dos clubes e servem só para identificar cada time.
- **Estaduais:** Paulista, Carioca, Mineiro, Gaúcho, Paranaense, Baiano, Cearense e Goiano, os que reúnem todos os clubes da Série A de 2027. São 346 jogos da primeira fase em `estaduais-2027.json`, copiados do Flashscore em 25/12/2026.
- **Resultados de 2026:** 823 jogos em `resultados-2026.json`, da ESPN e do Flashscore: os 380 do Brasileirão e os estaduais.
- **Placar em tempo real:** `/api/placares` consulta a ESPN a cada 20 segundos, só nas ligas com jogo na hora, e a página pergunta a cada 30. Cobre Premier League, LaLiga, Champions League, NBA, Brasileirão, Paulista, Carioca, Mineiro, Gaúcho e Copa Feminina. Resultado de jogo encerrado e hora por definir entram sozinhos em até dez minutos (`automatico.ts`). O serviço é aberto, mas não oficial: pode mudar ou parar sem aviso, e aí o site segue com as tabelas gravadas. Leia os termos da ESPN antes do uso comercial; para contratar outro fornecedor, só `src/features/jogos/espn.ts` muda. Placar posto no painel vale mais. Superliga, Copinha, Paranaense, Baiano, Cearense e Goiano não têm cobertura: use o painel.
- **Copa de 2026:** 104 jogos em `copa-2026.json`, com grupos e goleadores em `tabelas.ts`, da ESPN. O mata-mata está em `MataMataDaCopa.tsx`. Bandeiras do pacote flag-icons (licença MIT).
- **Jogo em destaque:** `JogoEmDestaque.tsx` mostra o jogo ao vivo ou o próximo, com posição, números da tabela e últimos cinco resultados calculados em `confrontos.ts`.
- **Experiências:** a lista de cartões está em `src/features/experiencias/Experiencias.tsx`.
- **Fotos de atletas:** rosto sempre na mesma escala. Ordem de escolha: no clube atual; depois, na seleção em 2025 ou 2026; por último, rosto fechado de foto antiga. Identidade sem confirmação fica com a camisa do time.
- **PENDÊNCIA antes de publicar:** as fotos de Calleri, Kaio Jorge, Luciano Juba, Pedro, Gabriel Barbosa, Viveros, Renê, Samuel Lino, Matheus Pereira, Carlos Vinícius, Robson, Carlão, Poveda, Patryck Ferreira, Kevin Serna, Léo Rafael, Rossetto, Moysés, Chiqueti, Bruno Santos, Lucas Alves, Felipe Hulk, Bareiro, Dellatorre, Oppenkoski, Jhuan Nunes, Paulinho, Isak, Grimaldo, Rogers, Budimir, Fermín, Zabiri, Suárez, Haaland, Malen, Guirassy, Douvikas, Rômulo, Vina, Booker, Murray, Shai Gilgeous-Alexander, Giannis, Brunson, Reaves, Tatum, Flagg, Verstappen, Russell, Norris, Dončić, Alysson, Thierno Barry, Roberto Fernández, Adrián Niño, Mikautadze, Tresoldi, Batrakov, Quiñones, Yamal, Jackson, Wellisson, Tiago Recife, Douglas Souza, Bruno Lima, Fabinho Polhão e Raphinha (arquivos `*-2026.webp`) foram enviadas pelo cliente, sem autor nem licença informados, e parecem de agência ou de imprensa. Confirme a licença de cada uma e complete o crédito em `src/config/fotos.ts`, ou troque a foto.
- **Notícias automáticas:** `src/features/noticias/automatico.ts` busca as manchetes da ESPN Brasil a cada 15 minutos (Brasileirão, Premier League, LaLiga, Champions, NBA e Fórmula 1). O cartão mostra título e resumo e abre a matéria na ESPN; a capa é foto do próprio site. Sem vídeos nem palpites de aposta. Vôlei e tênis continuam manuais. Leia os termos da ESPN antes do uso comercial.
- **Agência Brasil:** `agenciaBrasil.ts` traz os textos de esporte completos, com crédito e link, a cada 15 minutos. A reprodução vale para veículos de comunicação com fins jornalísticos; outro uso comercial pede licença (licenciamento@ebc.com.br). Só entra futebol, vôlei, basquete, Fórmula 1 e notícias de João Fonseca.
- **Outras ligas:** `extras.ts` traz a agenda de outras 24 competições (lista `EXTRAS` em `espn.ts`), de anteontem a 14 dias à frente, com escudo e placar da ESPN. Aparecem em Jogos e no calendário, não no destaque nem na faixa de placar.
- **Agenda do ge:** `ge.ts` lê o futebol, a NBA, o NBB, a Superliga e a NFL de ge.globo.com/agenda a cada 10 minutos: acrescenta jogos que faltam e o canal de transmissão. **Pendência antes de publicar:** os dados e escudos são da Globo e não há licença; confirmar com o cliente.
- **Jogadores no quadro dos jogos:** os recortes de `public/imagens/recortes` ligados em `times.ts`. Os dos clubes brasileiros e de parte da Europa saíram das fotos enviadas pelo cliente, com a mesma pendência de licença. Time sem jogador mostra o escudo.
- **Movimento:** entradas no scroll em CSS (`animation-timeline`), sem JavaScript. Navegador sem suporte e quem pede menos movimento veem tudo parado.
- **Atualização automática:** `src/features/competicoes/automatico.ts` traz classificação (a cada 10 minutos), artilharia (30) e o resumo de cada competição coberta; `src/features/jogos/automatico.ts` traz resultados, remarcações e jogos novos, como mata-mata, playoffs e a temporada seguinte. Na virada da temporada, a tabela antiga só sai quando a nova começa. Nas competições cobertas, a ESPN vale mais do que a tabela e a artilharia digitadas no painel. O Gaúcho não tem classificação na fonte, só jogos e artilharia. A Fórmula 1 de 2027 não traz a equipe do piloto. Clube novo aparece com a inicial até ganhar escudo em `times.ts`; artilheiro novo, com a camisa do time até ganhar foto em `tabelas.ts`. Notícias, vídeos, programação e as listas de datas em `datas.ts` continuam manuais.
- **Artilharia:** `tabelas.ts`, uma lista por competição. Quem não tem foto de uso livre aparece com a camisa do time; para trocar, coloque o arquivo em `public/imagens/jogadores` e o nome dele no fim da linha. As fotos são no clube, atual ou anterior, menos na Copa Feminina e onde só há foto livre na seleção.
- **Datas sem confronto:** mata-mata da Champions e da Copinha, Fórmula 1 de 2027 e Premier League 2027/28 ficam em `src/features/competicoes/datas.ts`.
- **Próxima temporada:** a Premier League 2027/28 vai de 13/08/2027 a 21/05/2028, sem jogos sorteados. As tabelas costumam sair em junho. Aí basta trocar os códigos no começo de `scripts/sincronizar-jogos.mjs`.
- **Classificações:** completas, em `src/features/competicoes/tabelas.ts`, no mesmo formato de texto usado no painel.
- **História das Copas:** a feminina fica em `src/features/copa/historia.ts` e a masculina em `historiaMasculina.ts`; as fotos, em `public/imagens/historia`. Só entram fotos do time campeão; ano sem foto mostra a bandeira e a taça. **Pendência antes de publicar:** as fotos femininas e as masculinas de 1938 a 2026 foram enviadas pelo cliente e parecem de agências (a de 1962 é da imago images / Horst Müller); confirme a licença ou troque. Depois da final de 2027, acrescente a edição à lista.
- **Copa Feminina de 2027:** grupos, 64 jogos e chave oficial em `src/features/copa/dados.ts`. O palpite de cada pessoa fica só no navegador dela.
- **Notícias e classificações:** texto próprio, com link para as fontes. **Não se atualizam sozinhas.** Antes de publicar o site, revise.
- **Fotos:** Wikimedia Commons, com autor e licença em `/creditos`.
- **Agência Publikkar:** dados de agenciapublikkar.com.br.

**Fictício**

- A empresa, a equipe e a grade. Os retratos da equipe e o estúdio da abertura foram feitos com IA, e o rodapé diz isso. Notícia real é assinada pela "Redação", nunca por um personagem.
- **Endereço:** Avenida Paulista, 2073, é um endereço comercial real usado só como **referência de localização**. A Pulso Sports não tem sede nem vínculo com o edifício.

**Decisões**

- **Transfermarkt:** o site declara os dados protegidos por direito autoral, então nada é copiado. Cada jogo de futebol tem links para as páginas de lá.
- **Escudos:** são os oficiais, usados só para identificar cada time. São marcas registradas dos clubes: antes de usar o site com fins comerciais, confirme se precisa de autorização.
- **Faixa da Copa na página inicial:** três jogadoras do elenco de dezembro de 2026, em fotos reais do mesmo jogo, sobre uma ilustração original do Rio feita com IA (`public/imagens/selecao/rio.webp`). Revise as jogadoras quando sair a convocação.
- **Marcas dos campeonatos e emblema da Copa:** são os oficiais, em `public/imagens/ligas`, com a mesma ressalva dos escudos. A taça e o emblema são propriedade da Fifa, que é rigorosa com uso comercial.
- **Jogadores nos cartões:** todos com uniforme de jogo do próprio clube, sem colete, agasalho nem roupa de treino. São fotos reais de atletas que estavam no elenco em dezembro de 2026, com o fundo retirado. Nenhuma pose foi criada ou alterada: cada um aparece como foi fotografado. Os arquivos ficam em `public/imagens/recortes`. Ficam em `src/features/jogos/times.ts`. **Revise a cada janela de transferências.** Time sem foto livre mostra o escudo.
- **Vídeos:** são de quem tem os direitos. YouTube e Vimeo tocam no site; os outros abrem na página de origem. Não há player de mentira.
- **Redes sociais da Pulso:** não existem. Basta preencher `redes` em `src/config/site.ts`.
