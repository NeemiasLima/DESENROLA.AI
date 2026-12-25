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

## Trocar conteúdo

| Quero mudar | Arquivo |
|---|---|
| Endereço, redes, crédito | `src/config/site.ts` |
| Notícias | `src/features/noticias/dados.ts` |
| Jogos da Premier League | `npm run jogos` |
| Outros jogos e canais | `src/features/jogos/cadastro.ts` |
| Classificações | `src/features/competicoes/dados.ts` |
| Grade | `src/features/programacao/dados.ts` |
| Equipe | `src/features/equipe/dados.ts` |
