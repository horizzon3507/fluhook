# Deploy em `fluhook.hory.one`

O fluhook é um app estático. O caminho recomendado é Cloudflare Pages, porque o composer usa `app.fluhook.hory.one` como segundo host e o GitHub Pages aceita só um domínio customizado por projeto.

## Cloudflare Pages

1. Em Cloudflare, abra **Workers & Pages → Create → Pages → Connect to Git**.
2. Selecione `horizzon3507/fluhook` e use:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node.js: `22` ou superior
3. Depois do primeiro deploy, abra **Custom domains** no projeto Pages.
4. Adicione os dois domínios ao mesmo projeto:
   - `fluhook.hory.one`
   - `app.fluhook.hory.one`
5. No DNS de `hory.one`, deixe os registros criados pela Cloudflare como CNAMEs proxied para o projeto Pages. Aguarde a emissão do certificado TLS.

Quando os dois hosts estiverem ativos, `https://fluhook.hory.one` abre a landing e `https://app.fluhook.hory.one` abre o composer. O código já faz essa separação automaticamente em produção.

## Sem Cloudflare Pages

Qualquer hosting estático funciona para a landing, mas precisa aceitar os dois hostnames apontando para o mesmo deploy. Se a plataforma aceitar só um hostname, use `/app` manualmente ou configure um redirect/proxy externo de `app.fluhook.hory.one` para o mesmo build.
