# fluhook

Webhook builder for Fluxer — compose, preview and send webhook messages with Fluxer-native visuals. AGPL-3.0.

## Recursos

- Landing page em português com entrada direta para o composer
- Composer visual em português para mensagens de webhook do Fluxer
- Canvas editável inspirado no chat, com texto, embeds, campos e anexos manipulados diretamente no fluxo
- Menus contextuais por embed para cor, data, autor, mídia, link e ícone de rodapé
- Embeds ricos com autor, cor, imagens, miniatura, rodapé e até 25 campos por embed
- Payload JSON validado, copiável e exportável, com validações junto dos blocos editados
- Código copiável para yuzuha, fluxer.js e fluxer.py gerado a partir da mensagem atual
- Envio direto para `/v1/webhooks/{id}/{token}` com `wait`, `thread_id` e multipart para arquivos
- Link vivo com URL do webhook, conteúdo, embeds, opções e anexos codificados no endereço

## Desenvolvimento

```bash
npm install
npm run dev
```

## Verificação

```bash
npm run typecheck
npm run build
```

## API

Implementado a partir da documentação pública de webhooks do Fluxer: <https://docs.fluxer.com/http-api/webhooks/>.

O envio usa JSON quando não há anexos e `multipart/form-data` quando há arquivos. Nenhum token ou webhook é enviado para outro serviço pelo fluhook; a requisição vai direto do navegador para a URL informada. O link vivo usa o fragmento do endereço, que não vai nas requisições HTTP, mas carrega o token do webhook e deve ser compartilhado apenas com quem pode vê-lo.

Para colocar no ar em `fluhook.hory.one`, veja [DEPLOYMENT.md](DEPLOYMENT.md).

## Licença

GNU Affero General Public License v3.0. Veja [LICENSE](LICENSE).
