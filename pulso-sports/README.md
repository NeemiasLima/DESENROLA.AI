# Pulso Sports

Plataforma de uma empresa **fictícia** de comunicação esportiva. Site criado pela [Agência Publikkar](https://agenciapublikkar.com.br/).

O plano, a identidade, a arquitetura e a lista do que é fictício estão em [`docs/PLANO.md`](docs/PLANO.md).

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # produção
npm run lint
```

## Configurar

Copie `.env.example` para `.env.local` e informe o endereço público do site, usado nos metadados e no sitemap.

O site público funciona sem banco, com o conteúdo de lançamento. Para ligar o painel e o formulário de contato:

1. Crie um Postgres. No Supabase: novo projeto, depois **Connect > Transaction pooler**.
2. Coloque o endereço em `DATABASE_URL`, no `.env.local` e na hospedagem. Nunca no código.
3. `npm run banco` cria as tabelas e carrega o conteúdo atual. Pode rodar de novo: nada é sobrescrito.
4. `npm run admin` pergunta nome, e-mail, papel e senha e cria o acesso. Também troca a senha de quem já existe.
5. Reinicie o site e entre em `/admin`.

## Painel

| Papel | Pode |
|---|---|
| `admin` | criar, editar, publicar e **excluir** |
| `editor` | criar, editar e publicar |

Notícias, categorias, jogos e resultados, competições, programação, equipe, vídeos, destaques da página inicial e mensagens recebidas. Ao salvar, o site público é atualizado na hora.

- **Placar em tempo real:** funciona sozinho no site hospedado, sem chave. Detalhes e limites em `docs/PLANO.md`.
- **Jogos e placares:** `npm run jogos` baixa Premier League, LaLiga, Champions League e NBA e `npm run banco` leva jogos novos e placares que faltam para o banco.
- **Conteúdo de lançamento:** fica nos arquivos `src/features/*/dados.ts`. Com o banco ligado, vale o que está no painel.
- **Endereço, redes e crédito:** `src/config/site.ts`.

## Classificação, artilharia e jogadores

- **Classificação no painel:** uma linha por time, com `|` entre os campos. A linha que começa com `#` dá nome às colunas e `##` abre um grupo. O formato está explicado no próprio campo.
- **Jogadores dos cartões:** `src/features/jogos/times.ts` liga cada time a um arquivo de `public/imagens/recortes` (460 x 560, WebP sem fundo). Time sem foto mostra o escudo. Crédito obrigatório em `src/config/fotos.ts`.
- **Copa Feminina:** dados em `src/features/copa/dados.ts`.
