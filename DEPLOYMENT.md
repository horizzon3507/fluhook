# Deploy em `fluhook.hory.one`

O fluhook é um app estático servido como Cloudflare Worker com Static Assets. O arquivo `wrangler.jsonc` já aponta `dist/` como diretório público e ativa fallback de SPA para rotas como `/app`.

## Cloudflare Workers Builds

1. Em Cloudflare, abra **Workers & Pages** e selecione o projeto `fluhook` conectado a `horizzon3507/fluhook`.
2. Em **Settings → Builds**, use:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Preview command: `npx wrangler preview`
   - Root directory: `/`
   - Node.js: `22` ou superior
3. Em **Settings → Domains & Routes**, adicione dois Custom Domains ao mesmo Worker:
   - `fluhook.hory.one`
   - `app.fluhook.hory.one`
4. Confirme que a conexão com GitHub e o build API token do Workers Builds estão válidos; falhas instantâneas antes do clone/build normalmente vêm dessa configuração, não do código.
5. A Cloudflare cria os registros DNS e certificados automaticamente quando `hory.one` está ativo na mesma conta.

Quando os dois hosts estiverem ativos, `https://fluhook.hory.one` abre a landing e `https://app.fluhook.hory.one` abre o composer. O código já faz essa separação automaticamente em produção.

## Validação local

```sh
npm run build
npx wrangler deploy --dry-run
```

O Worker atende também a rota `/avatar/*.webp`. A URL contém a miniatura do avatar e qualquer pessoa com o link pode vê-la. Para o Fluxer carregar a imagem, o editor precisa estar em um domínio público com o Worker publicado. O `not_found_handling: single-page-application` faz rotas internas caírem no `index.html`.

## Deploy manual pelo GitHub Actions

O workflow **Deploy** já está pronto no repositório, mas por enquanto não está em uso. Para habilitá-lo:

1. Crie os secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no ambiente `production` do repositório (Settings → Environments → production).
2. Rode por **Actions → Deploy → Run workflow** selecionando a branch `main`.
3. Só execute o deploy manual se o Workers Builds não estiver publicando o mesmo commit, para não haver dois deploys concorrentes do mesmo conteúdo.

O workflow confere os typechecks, o build e os testes antes de rodar `npx wrangler deploy`.
