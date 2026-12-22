# Changelog

We follow [Hory versioning](./VERSIONING.md) (**Simple `MAJOR.MINOR`**) and [Keep a Changelog](https://keepachangelog.com/). fluhook has one surface: **Web**.

<details>
<summary>To see more about versioning, expand this.</summary>

Public versions use two numbers without a prefix, for example `2.0` or `2.1-beta`.

- **`0.x`**: early versions that were usable but incomplete.
- **`1.0`**: the first version ready for daily use.
- **Small fixes**: builds such as `2.0.1` still appear as `2.0`. The next announced release includes the fixes in its notes. Patches announced before `2.0` keep their original dates and patch numbers below.

| Part | What you use | Example |
| --- | --- | --- |
| **Web** | The fluhook webhook composer in your browser | `2.0` |

Web is the only surface, so releases need no `m` marker or separate sections. Each heading shows the version and date (`DD/MM/YYYY`).

### What the pre-release suffix means

| Suffix | In plain words |
| --- | --- |
| **-alpha** | Early build. Features may be missing or broken. |
| **-beta** | Most features are in place and ready for testing. |
| **(no suffix)** | Stable release for daily use. |

</details>

## 2.1 · 21/12/2026

Animações mais leves, markdown do Fluxer completo e editor sem preview no canvas. Versão estável para Web de 21/12/2026 (2.1).

- Otimizei as cenas da landing e do editor para rodar a 60 fps mesmo sem GPU: mar sem blur, máscaras e recortes mais baratos, animações de cenário a 24 fps e fallback que reduz a velocidade ou congela o cenário em máquinas fracas.
- Adicionei suporte aos callouts do Fluxer (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` e `> [!CAUTION]`) com títulos em português.
- Adicionei spoilers inline (`||texto||`) e em bloco (`||` em linhas próprias), revelados por clique ou teclado.
- O campo de escrita do canvas agora mostra o markdown cru como digitado, sem trocar para preview; a prévia enxuta à direita continua renderizando o resultado final.
- Removi a piscada de borda na prévia ao digitar e estabilizei o marcador de navegação e modelos durante as animações de entrada.
- Deixei pronto o workflow manual de deploy pelo GitHub Actions, com build, testes e `wrangler deploy`, documentado em `DEPLOYMENT.md`.
- Various other small tweaks.

## 2.0 · 21/12/2026

A nova página inicial permite testar mensagens antes de abrir o editor. Versão estável para Web de 21/12/2026 (2.0).

- Edite os modelos de anúncio, boas-vindas, evento e status e continue no editor com o mesmo rascunho.
- Compare a mensagem nos temas do Fluxer, confira o JSON e copie o código no formato escolhido.
- Personalize o nome e o avatar da mensagem sem alterar a identidade original do webhook.
- Use imagens locais nos embeds e no ícone do rodapé. A miniatura do avatar pode ser visualizada por quem tiver o link.
- Navegue pelo teclado e use a preferência de movimento reduzido para desativar as animações do oceano e das seções.
- Consulte a versão e o commit no rodapé. As versões públicas passam a usar dois números, inclusive após pequenas correções.

## 1.4 · 17/12/2026

Editable-canvas composer with contextual controls and format-aware exports. Stable Web release on 17/12/2026 (1.4).

- Composer ganha um canvas editável: texto, título, descrição, campos e rodapé são alterados diretamente no objeto visual, com markdown renderizado fora do modo de edição.
- Prévia enxuta e somente leitura volta à coluna lateral, espelhando a mensagem final e mantendo o toggle de tema nela.
- Embeds e campos inline podem ser reordenados por arraste ou teclado no próprio canvas, com inserção de embeds e anexos sempre no fim do fluxo.
- Engrenagem de cada embed abre opções contextuais de autor, mídia, links e timestamp; validações aparecem no bloco afetado e erros principais ficam à esquerda de limpar.
- Borda colorida do embed abre o seletor de cor diretamente, sem passar pela engrenagem.
- Imagem e miniatura perguntam se a mídia entra por link ou upload; arquivos locais ganham preview, referências `attachment://` sincronizadas e nomes únicos no payload multipart.
- Exportações continuam em payload, yuzuha, fluxer.js e fluxer.py; o botão “Baixar” agora salva exatamente o formato da aba ativa.
- Links vivos preservam conteúdo, opções, tema, anexos, nomes únicos de upload e a relação entre arquivos e mídias de embeds.
- Destino, código e opções ficam em uma coluna lateral compacta, sem backend intermediário para envio ao webhook.
- Various other UI polish.

## 1.3 · 07/12/2026

Single-column composer, draggable embeds and a polished chat preview. Stable Web release on 07/12/2026 (1.3).

- Composer abandona a sidebar e vira coluna única: Destino (URL do webhook, nome e avatar por mensagem, copiar link vivo), payload JSON e Opções de envio ficam na coluna da prévia, e os links de ajuda moram no fim dela.
- Envio de webhook sobe para a navbar com validação e status expansíveis, anunciados também para leitores de tela.
- Embeds passam a ser reordenados arrastando pelo grip, com mouse ou pelas setas do teclado; os botões de subir/descer saem de cena.
- Seletor de tema da prévia vira dropdown customizado acessível, sem rótulo "tema" e sem cortar opções em prévias curtas.
- Prévia fica mais compacta: badge `BOT` sem ícone, altura do chat acompanha o conteúdo e o texto "prévia aproximada" sai do topo.
- Various other UI polish.

## 1.2 · 06/12/2026

Live share links, richer message previews and a flexible composer layout. Stable Web release on 06/12/2026 (1.2).

- Workspaces saem do composer e viram um link vivo em `#/composer/<dados>`, atualizado com URL do webhook, conteúdo, embeds, opções, tema da prévia e anexos.
- Painel “Link vivo” copia o endereço completo para restaurar ou compartilhar o estado; rascunhos criptografados antigos são migrados uma vez para o link.
- Prévia passa a renderizar links mascarados, URLs em angle brackets, emoji unicode por shortcode e emoji customizado do Fluxer pela CDN pública.
- Sidebar do composer pode ser recolhida, editor e prévia podem ser redimensionados por arraste, teclado ou sliders, e as preferências ficam persistidas localmente.
- Compartilhamento do app ganha social card próprio em PNG com metadados Open Graph e Twitter `summary_large_image`.

## 1.1 · 04/12/2026

Fluxer-native markdown blocks and configurable chat preview themes. Stable Web release on 04/12/2026 (1.1).

- Prévia passa a renderizar headings de `#` até `####`, subtexto com `-#`, listas com marcadores, listas numeradas e itens aninhados no formato do Fluxer.
- Citações com `>` e citações longas com `>>>` ganham a barra lateral, espaçamento e cor de texto mutado do Fluxer.
- Blocos de código com três crases aparecem sem highlight de sintaxe, com superfície, borda, tipografia mono e botão de copiar no padrão do Fluxer.
- Código inline mantém o estilo nativo de `texto` com fundo, contorno e cor específicos por tema.
- Fundo da prévia usa os tokens exatos do tema dark do Fluxer e pode ser alternado entre light, dark, dark legacy e midnight.
- Escolha do tema da prévia fica persistida junto das preferências criptografadas do composer.
- Campos de embed passam a ser reordenados por arraste na alça lateral, com suporte a teclado e limite visual dentro da lista.

## 1.0.2 · 02/12/2026

Reorderable embed fields. Stable Web release on 02/12/2026 (1.0.2).

- Campos de embed agora podem ser reordenados com setas para cima/baixo em cada linha.
- Botões respeitam os limites da lista, evitando mover o primeiro campo para cima ou o último para baixo.
- Ordem dos campos é preservada no rascunho criptografado e no payload enviado ao Fluxer.

## 1.0.1 · 02/12/2026

Hotfix for workspace deletion. Stable Web release on 02/12/2026 (1.0.1).

- Exclusão de workspace trocada de `window.confirm` para confirmação inline na própria linha, funcionando em navegadores/contextos que bloqueiam diálogos nativos.
- Exclusão agora exige dois cliques explícitos: lixeira para pedir confirmação e check para apagar, com botão de cancelar.
- Teste cobre exclusão do workspace ativo e inativo, cancelamento e persistência após reload.

## 1.0 · 02/12/2026

Encrypted workspaces for keeping separate webhook messages side by side. Stable Web release on 02/12/2026 (1.0).

- Sistema de workspaces na sidebar para criar mensagens independentes, cada uma com sua URL de webhook, conteúdo, embeds, opções e anexos.
- Troca de workspace sem perder o rascunho ativo, com migração automática do rascunho único anterior para o primeiro workspace.
- Criação, renomeação inline e exclusão confirmada de workspaces diretamente na sidebar.
- Todos os workspaces continuam persistidos no navegador dentro do mesmo rascunho criptografado AES-GCM, sem plaintext em `localStorage`.
- Layout da sidebar redimensionável preservado como preferência global criptografada.

## 0.3.1 · 02/12/2026

Resizable composer sidebar with encrypted layout persistence. Stable Web release on 02/12/2026 (0.3.1).

- Sidebar do composer redimensionável por arraste na borda, com limites mínimo/máximo e indicação visual durante o ajuste.
- Controle acessível por teclado com setas esquerda/direita para ajustar a largura.
- Largura escolhida persistida junto do rascunho criptografado, sem gravar a preferência em plaintext no navegador.
- Alça de redimensionamento oculta no layout mobile, onde a sidebar deixa de ficar fixa lateralmente.

## 0.3 · 02/12/2026

A cleaner block-style composer with a slimmer sidebar and polished controls. Stable Web release on 02/12/2026 (0.3).

- Mensagem e embeds unificados em um fluxo visual de blocos, com inserção contextual de embeds e reordenação simples.
- Composer reorganizado com sidebar fina na esquerda, opções de Webhook e Mensagem agrupadas, envio no fim da sidebar e área principal focada em escrever.
- Anexos integrados ao container de edição e payload JSON posicionado abaixo da prévia em telas com espaço.
- Color picker no estilo do Fluxer, com superfície de cor, hue, campo HEX e reset; calendário com ação de limpar.
- Popovers de cor e data reposicionados dentro da viewport para não ficarem cortados.
- Ícones migrados para Tabler e estado de payload válido/envio com acabamento visual mais claro.
- Navbar restaurada, footer removido do composer e correções de overflow horizontal em diferentes larguras.

## 0.2 · 01/12/2026

Encrypted local drafts and a deployment path for the production domain. Stable Web release on 01/12/2026 (0.2).

- Rascunho completo persistido no navegador, incluindo URL do webhook, conteúdo, embeds, opções de envio e anexos binários.
- Criptografia AES-GCM antes de gravar o rascunho em `localStorage`, com chave não exportável guardada pelo navegador em IndexedDB.
- Overflow criptografado em IndexedDB quando um rascunho grande não cabe na quota de `localStorage`.
- Migração automática do rascunho antigo e limpeza do formato plaintext anterior.
- Configuração de Cloudflare Workers Static Assets e guia de deploy para `fluhook.hory.one` e `app.fluhook.hory.one`.

## 0.1 · 01/12/2026

First definitive cut of the Fluxer webhook builder. Stable Web release on 01/12/2026 (0.1).

- Landing page em português com logo, seções divididas por categoria, footer e entrada direta para o composer.
- Composer em modo app com navegação própria, payload validado localmente, rascunho persistente e prévia aproximada do chat do Fluxer.
- Editor de mensagem com markdown simples, menções permitidas, threads, posts de fórum, tags e até dez anexos com envio multipart.
- Editor de embeds com campos, autor, cor, data, imagens e rodapé, incluindo color picker, checkbox e calendário customizados no visual do Fluxer.
- Painel de payload com cópia/exportação JSON e geração de código copiável para yuzuha, fluxer.js e fluxer.py.
- Envio direto para `/v1/webhooks/{id}/{token}` com `wait`, `thread_id` e anexos, sem backend intermediário.
- Licenciamento público sob GNU AGPLv3.
