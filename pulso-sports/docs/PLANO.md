# Pulso Sports: plano do projeto

**O esporte tem um pulso.** Plataforma de uma empresa fictícia de comunicação esportiva.

| Etapa | Situação |
|---|---|
| 1. Análise da referência | Concluída |
| 2. Identidade visual | Concluída |
| 3. Arquitetura | Concluída |
| 4. Homepage | **Aguardando aprovação** |
| 5. Páginas internas | Depois da aprovação |
| 6. Funcionalidades, Supabase e painel | Depois da etapa 5 |
| 7. Revisão completa | Depois da etapa 6 |

## 1. Análise

A referência foi usada para entender impacto, hierarquia e ritmo. Nada da marca dela foi reaproveitado.

| O que funciona na referência | Como a Pulso resolve |
|---|---|
| Contagem regressiva antes do site | Uma linha de batimento bate uma vez e a tela se abre por ela |
| Nome gigante atrás da equipe | "PULSO" atrás de seis profissionais, em três planos com paralaxe |
| Blocos preto, branco e cor chapada | Preto, branco nos jogos, amarelo na chamada editorial |
| Jogos em faixas com as cores dos times | As cores se encontram na diagonal da marca |
| Painéis de esportes que expandem | Competições em painéis, horizontais no desktop e verticais no celular |

Ficaram de fora, por serem marcas da referência: o álbum de figurinhas, a serifa itálica nas palavras de destaque, o mascote e o dicionário de bordões.

## 2. Identidade

- **Logo:** paralelogramo amarelo com a batida, "PULSO" em Anton e "SPORTS" em Barlow Condensed. O símbolo sozinho serve de favicon.
- **Diagonal de 10 graus:** a mesma inclinação está no logo, nos botões, nos filtros e nos jogos.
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

**Movimento:** uma abertura por sessão (dá para pular com clique, tecla ou rolagem), paralaxe na primeira tela e entrada única dos blocos. Quem pede menos movimento no sistema recebe a página parada.

## 3. Arquitetura

```
src/
  app/          rotas, metadados, robots, sitemap, erro e 404
  config/       marca, navegação, endereço e crédito da Publikkar
  components/   ui (genéricos), marca (logo e linha), layout (cabeçalho, busca, painel, rodapé)
  features/     abertura, noticias, jogos, competicoes, programacao, equipe, videos, chamada
  lib/          horário de Brasília, relógio, calendário, texto
```

Cada pasta de `features` tem `tipos.ts`, `dados.ts`, `servico.ts` e os componentes. **Os componentes nunca importam `dados.ts`:** recebem tudo do serviço. Na etapa 6 só os serviços mudam.

### Rotas da etapa 5

`/noticias`, `/noticias/[slug]`, `/jogos`, `/competicoes`, `/competicoes/[id]`, `/programacao`, `/equipe`, `/videos`, `/sobre`, `/contato` e `/admin`.

### Banco de dados da etapa 6 (Supabase)

| Tabela | Campos principais |
|---|---|
| `perfis` | `id` (auth.users), `nome`, `papel` (`admin`, `editor`) |
| `categorias` | `id`, `nome`, `slug`, `ordem` |
| `profissionais` | `id`, `nome`, `cargo`, `area`, `especialidade`, `bio`, `imagem`, `redes` |
| `noticias` | `slug`, `titulo`, `linha_fina`, `corpo`, `imagem`, `categoria_id`, `autor_id`, `status`, `publicado_em`, `destaque` |
| `competicoes` | `slug`, `nome`, `modalidade`, `abrangencia`, `resumo`, `imagem` |
| `times` | `id`, `nome`, `sigla`, `cor`, `brasao` |
| `jogos` | `competicao_id`, `casa_id`, `fora_id`, `inicio`, `local`, `status`, `placar_casa`, `placar_fora`, `demonstracao` |
| `programas` | `nome`, `descricao`, `apresentador_id`, `tipo`, `dia_semana`, `inicio`, `fim` |
| `videos` | `titulo`, `tipo`, `sinopse`, `imagem`, `provedor`, `video_id`, `publicado` |
| `mensagens` | `nome`, `email`, `assunto`, `mensagem`, `criado_em` |

Segurança: RLS em todas as tabelas, leitura pública só do que está publicado e escrita só para `admin` e `editor`. `mensagens` aceita inserção pelo servidor, com validação e limite de envios. As chaves ficam em variáveis de ambiente.

## O que é real e o que é fictício

- **Fictício:** a empresa, a equipe, os programas, os clubes, os jogos e os placares.
- **Real:** as informações das matérias e das competições, e a contagem para a Copa Feminina de 2027 (24 de junho).
- **Fotos:** todas geradas por IA. Nenhuma retrata uma pessoa real de propósito.
- **Endereço da redação:** Avenida Paulista, 2073, São Paulo. É um endereço comercial real, usado só como **referência de localização**. A Pulso Sports não tem sede nem vínculo com o edifício.
- **Redes sociais da Pulso:** não existem, por isso não aparecem. Basta preencher `redes` em `src/config/site.ts`.
- **Agência Publikkar:** nome, logo, endereço, telefone, e-mail e redes vieram de agenciapublikkar.com.br em dezembro de 2026.
