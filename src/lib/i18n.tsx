import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'pt', label: 'Português' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'id', label: 'Bahasa Indonesia' },
] as const

export type Language = (typeof LANGUAGES)[number]['code']

const en = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Experimental',
  'hero.title': 'Webhook messages for Fluxer, made visual.',
  'hero.tagline':
    'Compose Fluxer webhook messages and see exactly how they render.',
  'hero.live': 'Live preview',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'No tracking',
  'hero.agpl': 'AGPL open source',

  'workspace.untitled': 'Untitled',
  'workspace.title': 'Workspaces',
  'workspace.new': 'New workspace',
  'workspace.rename': 'Rename workspace',
  'workspace.delete': 'Delete workspace',
  'workspace.exportAll': 'Export all',
  'workspace.importAll': 'Import all',
  'workspace.imported': 'Workspaces imported.',
  'workspace.importFailed':
    'That file is not a fluhook export — use a JSON file exported from fluhook.',

  'compose.title': 'Compose',
  'compose.reset': 'Reset',

  'field.content': 'Message content',
  'field.contentPlaceholder': 'Write your message…',
  'field.markdownSupported': 'markdown supported',

  'embeds.add': '+ Add embed',
  'embeds.max': 'Maximum of {n} embeds per message.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Remove',
  'embed.title': 'Title',
  'embed.titlePlaceholder': 'Embed title',
  'embed.colour': 'Colour',
  'embed.titleUrl': 'Title URL',
  'embed.description': 'Description',
  'embed.descriptionPlaceholder': 'Embed body text…',
  'embed.authorName': 'Author name',
  'embed.authorUrl': 'Author URL',
  'embed.authorIconUrl': 'Author icon URL',
  'embed.imageUrl': 'Large image URL',
  'embed.thumbnailUrl': 'Thumbnail URL',
  'embed.footerText': 'Footer text',
  'embed.footerIconUrl': 'Footer icon URL',
  'embed.timestamp': 'Timestamp',
  'embed.timestampHint': 'ISO date, shown next to the footer',
  'embed.fields': 'Fields',
  'embed.addField': '+ Add field',
  'embed.fieldName': 'Name',
  'embed.fieldValue': 'Value',
  'embed.inline': 'Inline',
  'embed.removeField': 'Remove field',

  'preview.channel': '# your-channel',
  'preview.empty': 'Your message preview appears here…',
  'preview.today': 'Today at',

  'send.title': 'Send',
  'send.webhookUrl': 'Webhook URL',
  'send.webhookHint': 'Community settings → Webhooks on your Fluxer instance',
  'send.invalidUrl':
    "That doesn't look like a Fluxer webhook URL — copy it from Community settings → Webhooks.",
  'send.saved': 'Saved',
  'send.send': 'Send message',
  'send.sending': 'Sending…',
  'send.edit': 'Edit sent message',
  'send.export': 'Export JSON',
  'send.import': 'Import JSON',
  'send.sent': 'Message sent.',
  'send.sentEditable': 'Message sent — you can still edit it below.',
  'send.edited': 'Message edited.',
  'send.sendFailed': 'Unable to send. Check your connection and try again.',
  'send.networkError': 'Network error — the instance may be unreachable or blocking browser requests (CORS).',
  'send.editFailed':
    'Unable to edit the message. Check your connection and try again.',
  'send.imported': 'Message imported.',
  'send.importFailed':
    'That file is not a fluhook message — use a JSON file exported from fluhook.',
  'send.writeFirst': 'Write a message or add an embed first',

  'identity.title': 'Identity override',
  'identity.name': 'Webhook name',
  'identity.nameHint': "Defaults to the webhook's own name",
  'identity.namePlaceholder': 'Captain Hook',
  'identity.avatarUrl': 'Avatar URL',

  'picker.reset': 'Reset',
  'picker.pick': 'Pick a colour',
  'picker.colour': 'Colour {hex}',

  'footer.text':
    'fluhook is free and open source under the {agpl}, like {fluxer} itself.',
  'footer.disclaimer': 'Not affiliated with Fluxer.',
  'footer.agpl': 'AGPL licence',
  'nav.features': 'Features',
  'nav.how': 'How it works',
  'nav.oss': 'Open source',
  'nav.app': 'App',
  'hero.cta': 'See what it does',
  'feat.eyebrow': 'Features',
  'feat.title': 'Everything a webhook message can carry',
  'f1.t': 'Live preview',
  'f1.d': 'The message renders as you type, exactly as it will land in the channel — markdown, embeds, jumbo emoji and all.',
  'f2.t': 'Multi-embed',
  'f2.d': 'Stack up to ten rich embeds with fields, images, footers and colors, arranged in the same grid Fluxer uses.',
  'f3.t': 'Real emoji',
  'f3.d': 'Unicode emoji render as proper glyphs and custom <:name:id> tags resolve inline, jumbo when the message is all emoji.',
  'f4.t': 'Workspaces',
  'f4.d': 'Keep every draft in its own workspace, rename and switch freely. Everything persists locally, nothing leaves the browser.',
  'f5.t': 'Seven languages',
  'f5.d': 'The interface speaks English, Português, Español, Deutsch, Français, हिन्दी and Bahasa Indonesia, detected on arrival.',
  'f6.t': 'No tracking',
  'f6.d': 'No accounts, no servers, no analytics. Webhook URLs stay in your localStorage and exports travel as plain JSON.',
  'show.eyebrow': 'Exact render',
  'show.title': 'What you type is what lands',
  'show.desc': 'This is not a mockup. The composer preview uses the same renderer you are looking at now — markdown, embed chrome, emoji and timestamps included — so nothing about the message surprises you after it is sent.',
  'how.eyebrow': 'How it works',
  'how.title': 'Three steps, no account',
  's1.t': 'Paste the webhook URL',
  's1.d': 'Create a webhook in your Fluxer community settings and drop the URL in. It never leaves your browser.',
  's2.t': 'Compose the message',
  's2.d': 'Write content, build embeds, override the name and avatar. Watch the exact render update live.',
  's3.t': 'Send, then edit',
  's3.d': 'Fire it into the channel, and edit it afterwards right from the same draft when something needs fixing.',
  'oss.title': 'Free and open source, like Fluxer itself',
  'oss.desc': 'fluhook is AGPL-3.0. Read the code, run it yourself, open an issue or send a pull request.',
  'foot.tagline': 'Compose rich webhook messages for Fluxer, exactly as they will land.',
  'foot.project': 'Project',
  'foot.built': 'Built with',
  'foot.legal': 'fluhook is free and open source under the AGPL licence, like Fluxer itself.',
  'foot.affil': 'Not affiliated with Fluxer.',

}

export type MessageKey = keyof typeof en

type Dict = Record<MessageKey, string>

const pt: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Experimental',
  'hero.title': 'Webhooks do Fluxer, compostos visualmente.',
  'hero.tagline':
    'Componha mensagens de webhook para o Fluxer e veja exatamente como elas ficam.',
  'hero.live': 'Preview ao vivo',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sem rastreamento',
  'hero.agpl': 'Código aberto AGPL',

  'workspace.untitled': 'Sem título',
  'workspace.title': 'Workspaces',
  'workspace.new': 'Novo workspace',
  'workspace.rename': 'Renomear workspace',
  'workspace.delete': 'Excluir workspace',
  'workspace.exportAll': 'Exportar tudo',
  'workspace.importAll': 'Importar tudo',
  'workspace.imported': 'Workspaces importados.',
  'workspace.importFailed':
    'Esse arquivo não é um export do fluhook — use um JSON exportado do fluhook.',

  'compose.title': 'Compor',
  'compose.reset': 'Limpar',

  'field.content': 'Conteúdo da mensagem',
  'field.contentPlaceholder': 'Escreva sua mensagem…',
  'field.markdownSupported': 'suporta markdown',

  'embeds.add': '+ Adicionar embed',
  'embeds.max': 'Máximo de {n} embeds por mensagem.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Remover',
  'embed.title': 'Título',
  'embed.titlePlaceholder': 'Título do embed',
  'embed.colour': 'Cor',
  'embed.titleUrl': 'URL do título',
  'embed.description': 'Descrição',
  'embed.descriptionPlaceholder': 'Texto do embed…',
  'embed.authorName': 'Nome do autor',
  'embed.authorUrl': 'URL do autor',
  'embed.authorIconUrl': 'URL do ícone do autor',
  'embed.imageUrl': 'URL da imagem grande',
  'embed.thumbnailUrl': 'URL da miniatura',
  'embed.footerText': 'Texto do rodapé',
  'embed.footerIconUrl': 'URL do ícone do rodapé',
  'embed.timestamp': 'Data e hora',
  'embed.timestampHint': 'Data ISO, exibida junto ao rodapé',
  'embed.fields': 'Campos',
  'embed.addField': '+ Adicionar campo',
  'embed.fieldName': 'Nome',
  'embed.fieldValue': 'Valor',
  'embed.inline': 'Em linha',
  'embed.removeField': 'Remover campo',

  'preview.channel': '# seu-canal',
  'preview.empty': 'O preview da sua mensagem aparece aqui…',
  'preview.today': 'Hoje às',

  'send.title': 'Enviar',
  'send.webhookUrl': 'URL do webhook',
  'send.webhookHint': 'Configurações da comunidade → Webhooks na sua instância Fluxer',
  'send.invalidUrl':
    'Isso não parece uma URL de webhook do Fluxer — copie em Configurações da comunidade → Webhooks.',
  'send.saved': 'Salvos',
  'send.send': 'Enviar mensagem',
  'send.sending': 'Enviando…',
  'send.edit': 'Editar mensagem enviada',
  'send.export': 'Exportar JSON',
  'send.import': 'Importar JSON',
  'send.sent': 'Mensagem enviada.',
  'send.sentEditable': 'Mensagem enviada — você ainda pode editá-la abaixo.',
  'send.edited': 'Mensagem editada.',
  'send.sendFailed': 'Não foi possível enviar. Verifique sua conexão e tente de novo.',
  'send.networkError': 'Erro de rede — a instância pode estar inacessível ou bloqueando requisições do navegador (CORS).',
  'send.editFailed':
    'Não foi possível editar a mensagem. Verifique sua conexão e tente de novo.',
  'send.imported': 'Mensagem importada.',
  'send.importFailed':
    'Esse arquivo não é uma mensagem do fluhook — use um JSON exportado do fluhook.',
  'send.writeFirst': 'Escreva uma mensagem ou adicione um embed primeiro',

  'identity.title': 'Substituição de identidade',
  'identity.name': 'Nome do webhook',
  'identity.nameHint': 'Por padrão usa o nome do próprio webhook',
  'identity.namePlaceholder': 'Capitão Gancho',
  'identity.avatarUrl': 'URL do avatar',

  'picker.reset': 'Redefinir',
  'picker.pick': 'Escolher cor',
  'picker.colour': 'Cor {hex}',

  'footer.text':
    'fluhook é livre e de código aberto sob a {agpl}, como o próprio {fluxer}.',
  'footer.disclaimer': 'Sem afiliação com o Fluxer.',
  'footer.agpl': 'licença AGPL',
  'nav.features': 'Recursos',
  'nav.how': 'Como funciona',
  'nav.oss': 'Código aberto',
  'nav.app': 'App',
  'hero.cta': 'Veja o que ele faz',
  'feat.eyebrow': 'Recursos',
  'feat.title': 'Tudo que uma mensagem de webhook pode carregar',
  'f1.t': 'Preview ao vivo',
  'f1.d': 'A mensagem renderiza enquanto você digita, exatamente como vai cair no canal — markdown, embeds, emoji jumbo e tudo mais.',
  'f2.t': 'Multi-embed',
  'f2.d': 'Empilhe até dez embeds ricos com campos, imagens, rodapés e cores, no mesmo grid que o Fluxer usa.',
  'f3.t': 'Emoji de verdade',
  'f3.d': 'Emojis unicode renderizam como glifos de verdade e tags customizadas <:nome:id> resolvem inline, jumbo quando a mensagem é só emoji.',
  'f4.t': 'Workspaces',
  'f4.d': 'Guarde cada rascunho no seu workspace, renomeie e alterne à vontade. Tudo persiste localmente, nada sai do navegador.',
  'f5.t': 'Sete idiomas',
  'f5.d': 'A interface fala English, Português, Español, Deutsch, Français, हिन्दी e Bahasa Indonesia, detectado na chegada.',
  'f6.t': 'Sem rastreamento',
  'f6.d': 'Sem contas, sem servidores, sem analytics. As URLs de webhook ficam no seu localStorage e os exports viajam como JSON puro.',
  'show.eyebrow': 'Render exato',
  'show.title': 'O que você digita é o que chega',
  'show.desc': 'Isso não é um mockup. O preview do composer usa o mesmo renderizador que você está vendo agora — markdown, chrome de embed, emoji e timestamps inclusos — então nada na mensagem te surpreende depois de enviada.',
  'how.eyebrow': 'Como funciona',
  'how.title': 'Três passos, sem conta',
  's1.t': 'Cole a URL do webhook',
  's1.d': 'Crie um webhook nas configurações da sua comunidade Fluxer e cole a URL. Ela nunca sai do seu navegador.',
  's2.t': 'Componha a mensagem',
  's2.d': 'Escreva o conteúdo, monte embeds, sobrescreva nome e avatar. Veja o render exato atualizar ao vivo.',
  's3.t': 'Envie, depois edite',
  's3.d': 'Mande pro canal e edite depois direto do mesmo rascunho quando algo precisar de correção.',
  'oss.title': 'Livre e de código aberto, como o próprio Fluxer',
  'oss.desc': 'fluhook é AGPL-3.0. Leia o código, rode você mesmo, abra uma issue ou mande um pull request.',
  'foot.tagline': 'Componha mensagens ricas de webhook pro Fluxer, exatamente como elas vão chegar.',
  'foot.project': 'Projeto',
  'foot.built': 'Feito com',
  'foot.legal': 'fluhook é livre e de código aberto sob a licença AGPL, como o próprio Fluxer.',
  'foot.affil': 'Sem afiliação com o Fluxer.',

}

const es: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Experimental',
  'hero.title': 'Webhooks de Fluxer, compuestos visualmente.',
  'hero.tagline':
    'Redacta mensajes de webhook para Fluxer y mira exactamente cómo se ven.',
  'hero.live': 'Vista previa en vivo',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sin rastreo',
  'hero.agpl': 'Código abierto AGPL',

  'workspace.untitled': 'Sin título',
  'workspace.title': 'Espacios',
  'workspace.new': 'Nuevo espacio de trabajo',
  'workspace.rename': 'Renombrar espacio de trabajo',
  'workspace.delete': 'Eliminar espacio de trabajo',
  'workspace.exportAll': 'Exportar todo',
  'workspace.importAll': 'Importar todo',
  'workspace.imported': 'Espacios de trabajo importados.',
  'workspace.importFailed':
    'Ese archivo no es una exportación de fluhook — usa un JSON exportado de fluhook.',

  'compose.title': 'Redactar',
  'compose.reset': 'Restablecer',

  'field.content': 'Contenido del mensaje',
  'field.contentPlaceholder': 'Escribe tu mensaje…',
  'field.markdownSupported': 'compatible con markdown',

  'embeds.add': '+ Añadir embed',
  'embeds.max': 'Máximo de {n} embeds por mensaje.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Eliminar',
  'embed.title': 'Título',
  'embed.titlePlaceholder': 'Título del embed',
  'embed.colour': 'Color',
  'embed.titleUrl': 'URL del título',
  'embed.description': 'Descripción',
  'embed.descriptionPlaceholder': 'Texto del embed…',
  'embed.authorName': 'Nombre del autor',
  'embed.authorUrl': 'URL del autor',
  'embed.authorIconUrl': 'URL del icono del autor',
  'embed.imageUrl': 'URL de la imagen grande',
  'embed.thumbnailUrl': 'URL de la miniatura',
  'embed.footerText': 'Texto del pie',
  'embed.footerIconUrl': 'URL del icono del pie',
  'embed.timestamp': 'Fecha y hora',
  'embed.timestampHint': 'Fecha ISO, se muestra junto al pie',
  'embed.fields': 'Campos',
  'embed.addField': '+ Añadir campo',
  'embed.fieldName': 'Nombre',
  'embed.fieldValue': 'Valor',
  'embed.inline': 'En línea',
  'embed.removeField': 'Eliminar campo',

  'preview.channel': '# tu-canal',
  'preview.empty': 'La vista previa de tu mensaje aparece aquí…',
  'preview.today': 'Hoy a las',

  'send.title': 'Enviar',
  'send.webhookUrl': 'URL del webhook',
  'send.webhookHint': 'Ajustes de la comunidad → Webhooks en tu instancia de Fluxer',
  'send.invalidUrl':
    'Eso no parece una URL de webhook de Fluxer — cópiala de Ajustes de la comunidad → Webhooks.',
  'send.saved': 'Guardados',
  'send.send': 'Enviar mensaje',
  'send.sending': 'Enviando…',
  'send.edit': 'Editar mensaje enviado',
  'send.export': 'Exportar JSON',
  'send.import': 'Importar JSON',
  'send.sent': 'Mensaje enviado.',
  'send.sentEditable': 'Mensaje enviado — aún puedes editarlo abajo.',
  'send.edited': 'Mensaje editado.',
  'send.sendFailed': 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.',
  'send.networkError': 'Error de red — la instancia puede estar inaccesible o bloqueando las peticiones del navegador (CORS).',
  'send.editFailed':
    'No se pudo editar el mensaje. Revisa tu conexión e inténtalo de nuevo.',
  'send.imported': 'Mensaje importado.',
  'send.importFailed':
    'Ese archivo no es un mensaje de fluhook — usa un JSON exportado de fluhook.',
  'send.writeFirst': 'Escribe un mensaje o añade un embed primero',

  'identity.title': 'Anular identidad',
  'identity.name': 'Nombre del webhook',
  'identity.nameHint': 'Por defecto usa el nombre del propio webhook',
  'identity.namePlaceholder': 'Capitán Garfio',
  'identity.avatarUrl': 'URL del avatar',

  'picker.reset': 'Restablecer',
  'picker.pick': 'Elegir color',
  'picker.colour': 'Color {hex}',

  'footer.text':
    'fluhook es libre y de código abierto bajo la {agpl}, como el propio {fluxer}.',
  'footer.disclaimer': 'Sin afiliación con Fluxer.',
  'footer.agpl': 'licencia AGPL',
  'nav.features': 'Funciones',
  'nav.how': 'Cómo funciona',
  'nav.oss': 'Código abierto',
  'nav.app': 'App',
  'hero.cta': 'Mira lo que hace',
  'feat.eyebrow': 'Funciones',
  'feat.title': 'Todo lo que un mensaje de webhook puede llevar',
  'f1.t': 'Vista en vivo',
  'f1.d': 'El mensaje se renderiza mientras escribes, exactamente como llegará al canal: markdown, embeds, emoji jumbo y todo.',
  'f2.t': 'Multi-embed',
  'f2.d': 'Apila hasta diez embeds ricos con campos, imágenes, pies y colores, en la misma cuadrícula que usa Fluxer.',
  'f3.t': 'Emoji reales',
  'f3.d': 'Los emoji unicode se renderizan como glifos reales y las etiquetas <:nombre:id> se resuelven en línea, jumbo cuando el mensaje es solo emoji.',
  'f4.t': 'Espacios de trabajo',
  'f4.d': 'Guarda cada borrador en su propio espacio, renombra y cambia libremente. Todo persiste localmente, nada sale del navegador.',
  'f5.t': 'Siete idiomas',
  'f5.d': 'La interfaz habla English, Português, Español, Deutsch, Français, हिन्दी y Bahasa Indonesia, detectado al llegar.',
  'f6.t': 'Sin rastreo',
  'f6.d': 'Sin cuentas, sin servidores, sin analítica. Las URLs de webhook quedan en tu localStorage y las exportaciones viajan como JSON plano.',
  'show.eyebrow': 'Render exacto',
  'show.title': 'Lo que escribes es lo que llega',
  'show.desc': 'Esto no es una maqueta. La vista previa usa el mismo renderizador que estás viendo ahora — markdown, chrome de embed, emoji y marcas de tiempo incluidos — así que nada del mensaje te sorprende después de enviarlo.',
  'how.eyebrow': 'Cómo funciona',
  'how.title': 'Tres pasos, sin cuenta',
  's1.t': 'Pega la URL del webhook',
  's1.d': 'Crea un webhook en los ajustes de tu comunidad Fluxer y pega la URL. Nunca sale de tu navegador.',
  's2.t': 'Redacta el mensaje',
  's2.d': 'Escribe el contenido, crea embeds, cambia nombre y avatar. Mira el render exacto actualizarse en vivo.',
  's3.t': 'Envía, luego edita',
  's3.d': 'Mándalo al canal y edítalo después desde el mismo borrador cuando algo necesite corrección.',
  'oss.title': 'Libre y de código abierto, como el propio Fluxer',
  'oss.desc': 'fluhook es AGPL-3.0. Lee el código, ejecútalo tú mismo, abre un issue o envía un pull request.',
  'foot.tagline': 'Redacta mensajes ricos de webhook para Fluxer, exactamente como llegarán.',
  'foot.project': 'Proyecto',
  'foot.built': 'Hecho con',
  'foot.legal': 'fluhook es libre y de código abierto bajo la licencia AGPL, como el propio Fluxer.',
  'foot.affil': 'Sin afiliación con Fluxer.',

}

const de: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Experimentell',
  'hero.title': 'Fluxer-Webhooks, visuell zusammengestellt.',
  'hero.tagline':
    'Verfasse Webhook-Nachrichten für Fluxer und sieh genau, wie sie aussehen.',
  'hero.live': 'Live-Vorschau',
  'hero.multi': 'Multi-Embed',
  'hero.tracking': 'Kein Tracking',
  'hero.agpl': 'AGPL Open Source',

  'workspace.untitled': 'Unbenannt',
  'workspace.title': 'Workspaces',
  'workspace.new': 'Neuer Workspace',
  'workspace.rename': 'Workspace umbenennen',
  'workspace.delete': 'Workspace löschen',
  'workspace.exportAll': 'Alles exportieren',
  'workspace.importAll': 'Alles importieren',
  'workspace.imported': 'Workspaces importiert.',
  'workspace.importFailed':
    'Diese Datei ist kein fluhook-Export — verwende eine aus fluhook exportierte JSON-Datei.',

  'compose.title': 'Verfassen',
  'compose.reset': 'Zurücksetzen',

  'field.content': 'Nachrichteninhalt',
  'field.contentPlaceholder': 'Schreibe deine Nachricht…',
  'field.markdownSupported': 'Markdown wird unterstützt',

  'embeds.add': '+ Embed hinzufügen',
  'embeds.max': 'Maximal {n} Embeds pro Nachricht.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Entfernen',
  'embed.title': 'Titel',
  'embed.titlePlaceholder': 'Embed-Titel',
  'embed.colour': 'Farbe',
  'embed.titleUrl': 'Titel-URL',
  'embed.description': 'Beschreibung',
  'embed.descriptionPlaceholder': 'Embed-Text…',
  'embed.authorName': 'Autorname',
  'embed.authorUrl': 'Autor-URL',
  'embed.authorIconUrl': 'Autor-Icon-URL',
  'embed.imageUrl': 'URL des großen Bildes',
  'embed.thumbnailUrl': 'Vorschaubild-URL',
  'embed.footerText': 'Fußzeilentext',
  'embed.footerIconUrl': 'Fußzeilen-Icon-URL',
  'embed.timestamp': 'Zeitstempel',
  'embed.timestampHint': 'ISO-Datum, wird neben der Fußzeile angezeigt',
  'embed.fields': 'Felder',
  'embed.addField': '+ Feld hinzufügen',
  'embed.fieldName': 'Name',
  'embed.fieldValue': 'Wert',
  'embed.inline': 'Inline',
  'embed.removeField': 'Feld entfernen',

  'preview.channel': '# dein-kanal',
  'preview.empty': 'Die Vorschau deiner Nachricht erscheint hier…',
  'preview.today': 'Heute um',

  'send.title': 'Senden',
  'send.webhookUrl': 'Webhook-URL',
  'send.webhookHint': 'Community-Einstellungen → Webhooks auf deiner Fluxer-Instanz',
  'send.invalidUrl':
    'Das sieht nicht nach einer Fluxer-Webhook-URL aus — kopiere sie aus Community-Einstellungen → Webhooks.',
  'send.saved': 'Gespeichert',
  'send.send': 'Nachricht senden',
  'send.sending': 'Wird gesendet…',
  'send.edit': 'Gesendete Nachricht bearbeiten',
  'send.export': 'JSON exportieren',
  'send.import': 'JSON importieren',
  'send.sent': 'Nachricht gesendet.',
  'send.sentEditable': 'Nachricht gesendet — du kannst sie unten noch bearbeiten.',
  'send.edited': 'Nachricht bearbeitet.',
  'send.sendFailed':
    'Senden fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.',
  'send.networkError': 'Netzwerkfehler — die Instanz ist möglicherweise nicht erreichbar oder blockiert Browser-Anfragen (CORS).',
  'send.editFailed':
    'Die Nachricht konnte nicht bearbeitet werden. Prüfe deine Verbindung und versuche es erneut.',
  'send.imported': 'Nachricht importiert.',
  'send.importFailed':
    'Diese Datei ist keine fluhook-Nachricht — verwende eine aus fluhook exportierte JSON-Datei.',
  'send.writeFirst': 'Schreibe zuerst eine Nachricht oder füge ein Embed hinzu',

  'identity.title': 'Identität überschreiben',
  'identity.name': 'Webhook-Name',
  'identity.nameHint': 'Standardmäßig wird der eigene Name des Webhooks verwendet',
  'identity.namePlaceholder': 'Käpt’n Hook',
  'identity.avatarUrl': 'Avatar-URL',

  'picker.reset': 'Zurücksetzen',
  'picker.pick': 'Farbe wählen',
  'picker.colour': 'Farbe {hex}',

  'footer.text':
    'fluhook ist frei und Open Source unter der {agpl}, wie {fluxer} selbst.',
  'footer.disclaimer': 'Keine Verbindung zu Fluxer.',
  'footer.agpl': 'AGPL-Lizenz',
  'nav.features': 'Funktionen',
  'nav.how': 'So funktioniert es',
  'nav.oss': 'Open Source',
  'nav.app': 'App',
  'hero.cta': 'Sieh, was es kann',
  'feat.eyebrow': 'Funktionen',
  'feat.title': 'Alles, was eine Webhook-Nachricht tragen kann',
  'f1.t': 'Live-Vorschau',
  'f1.d': 'Die Nachricht rendert beim Tippen, genau wie sie im Kanal ankommt — Markdown, Embeds, Jumbo-Emoji und alles.',
  'f2.t': 'Multi-Embed',
  'f2.d': 'Staple bis zu zehn reiche Embeds mit Feldern, Bildern, Footern und Farben, im selben Raster wie Fluxer.',
  'f3.t': 'Echte Emoji',
  'f3.d': 'Unicode-Emoji rendern als echte Glyphen und eigene <:name:id>-Tags lösen inline auf, jumbo wenn die Nachricht nur Emoji ist.',
  'f4.t': 'Workspaces',
  'f4.d': 'Jeder Entwurf in eigenem Workspace, frei umbenennen und wechseln. Alles bleibt lokal, nichts verlässt den Browser.',
  'f5.t': 'Sieben Sprachen',
  'f5.d': 'Die Oberfläche spricht English, Português, Español, Deutsch, Français, हिन्दी und Bahasa Indonesia, bei Ankunft erkannt.',
  'f6.t': 'Kein Tracking',
  'f6.d': 'Keine Konten, keine Server, keine Analytics. Webhook-URLs bleiben in deinem localStorage, Exporte reisen als reines JSON.',
  'show.eyebrow': 'Exaktes Rendering',
  'show.title': 'Was du tippst, kommt an',
  'show.desc': 'Das ist kein Mockup. Die Vorschau nutzt denselben Renderer, den du gerade siehst — Markdown, Embed-Chrome, Emoji und Zeitstempel inklusive — also überrascht dich nichts nach dem Senden.',
  'how.eyebrow': 'So funktioniert es',
  'how.title': 'Drei Schritte, kein Konto',
  's1.t': 'Webhook-URL einfügen',
  's1.d': 'Erstelle einen Webhook in den Community-Einstellungen auf Fluxer und füge die URL ein. Sie verlässt nie deinen Browser.',
  's2.t': 'Nachricht verfassen',
  's2.d': 'Schreibe Inhalt, baue Embeds, überschreibe Name und Avatar. Sieh das exakte Rendering live.',
  's3.t': 'Senden, dann bearbeiten',
  's3.d': 'Feuere sie in den Kanal und bearbeite sie danach direkt aus demselben Entwurf, wenn etwas korrigiert werden muss.',
  'oss.title': 'Frei und Open Source, wie Fluxer selbst',
  'oss.desc': 'fluhook ist AGPL-3.0. Lies den Code, betreibe es selbst, öffne ein Issue oder sende einen Pull Request.',
  'foot.tagline': 'Verfasse reiche Webhook-Nachrichten für Fluxer, genau wie sie ankommen.',
  'foot.project': 'Projekt',
  'foot.built': 'Gebaut mit',
  'foot.legal': 'fluhook ist frei und Open Source unter der AGPL-Lizenz, wie Fluxer selbst.',
  'foot.affil': 'Nicht mit Fluxer affiliiert.',

}

const fr: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Expérimental',
  'hero.title': 'Webhooks Fluxer, composés visuellement.',
  'hero.tagline':
    'Rédigez des messages webhook pour Fluxer et voyez exactement leur rendu.',
  'hero.live': 'Aperçu en direct',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sans pistage',
  'hero.agpl': 'Open source AGPL',

  'workspace.untitled': 'Sans titre',
  'workspace.title': 'Espaces',
  'workspace.new': 'Nouvel espace de travail',
  'workspace.rename': 'Renommer l’espace de travail',
  'workspace.delete': 'Supprimer l’espace de travail',
  'workspace.exportAll': 'Tout exporter',
  'workspace.importAll': 'Tout importer',
  'workspace.imported': 'Espaces de travail importés.',
  'workspace.importFailed':
    'Ce fichier n’est pas un export fluhook — utilisez un JSON exporté depuis fluhook.',

  'compose.title': 'Rédiger',
  'compose.reset': 'Réinitialiser',

  'field.content': 'Contenu du message',
  'field.contentPlaceholder': 'Écrivez votre message…',
  'field.markdownSupported': 'markdown pris en charge',

  'embeds.add': '+ Ajouter un embed',
  'embeds.max': 'Maximum de {n} embeds par message.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Supprimer',
  'embed.title': 'Titre',
  'embed.titlePlaceholder': 'Titre de l’embed',
  'embed.colour': 'Couleur',
  'embed.titleUrl': 'URL du titre',
  'embed.description': 'Description',
  'embed.descriptionPlaceholder': 'Texte de l’embed…',
  'embed.authorName': 'Nom de l’auteur',
  'embed.authorUrl': 'URL de l’auteur',
  'embed.authorIconUrl': 'URL de l’icône de l’auteur',
  'embed.imageUrl': 'URL de la grande image',
  'embed.thumbnailUrl': 'URL de la miniature',
  'embed.footerText': 'Texte du pied de page',
  'embed.footerIconUrl': 'URL de l’icône du pied de page',
  'embed.timestamp': 'Date et heure',
  'embed.timestampHint': 'Date ISO, affichée près du pied de page',
  'embed.fields': 'Champs',
  'embed.addField': '+ Ajouter un champ',
  'embed.fieldName': 'Nom',
  'embed.fieldValue': 'Valeur',
  'embed.inline': 'En ligne',
  'embed.removeField': 'Supprimer le champ',

  'preview.channel': '# votre-salon',
  'preview.empty': 'L’aperçu de votre message apparaît ici…',
  'preview.today': 'Aujourd’hui à',

  'send.title': 'Envoyer',
  'send.webhookUrl': 'URL du webhook',
  'send.webhookHint': 'Paramètres de la communauté → Webhooks sur votre instance Fluxer',
  'send.invalidUrl':
    'Cela ne ressemble pas à une URL de webhook Fluxer — copiez-la depuis Paramètres de la communauté → Webhooks.',
  'send.saved': 'Enregistrés',
  'send.send': 'Envoyer le message',
  'send.sending': 'Envoi…',
  'send.edit': 'Modifier le message envoyé',
  'send.export': 'Exporter en JSON',
  'send.import': 'Importer du JSON',
  'send.sent': 'Message envoyé.',
  'send.sentEditable': 'Message envoyé — vous pouvez encore le modifier ci-dessous.',
  'send.edited': 'Message modifié.',
  'send.sendFailed':
    'Échec de l’envoi. Vérifiez votre connexion et réessayez.',
  'send.networkError': 'Erreur réseau — l’instance est peut-être injoignable ou bloque les requêtes du navigateur (CORS).',
  'send.editFailed':
    'Impossible de modifier le message. Vérifiez votre connexion et réessayez.',
  'send.imported': 'Message importé.',
  'send.importFailed':
    'Ce fichier n’est pas un message fluhook — utilisez un JSON exporté depuis fluhook.',
  'send.writeFirst': 'Écrivez d’abord un message ou ajoutez un embed',

  'identity.title': 'Remplacement d’identité',
  'identity.name': 'Nom du webhook',
  'identity.nameHint': 'Utilise par défaut le nom du webhook lui-même',
  'identity.namePlaceholder': 'Capitaine Crochet',
  'identity.avatarUrl': 'URL de l’avatar',

  'picker.reset': 'Réinitialiser',
  'picker.pick': 'Choisir une couleur',
  'picker.colour': 'Couleur {hex}',

  'footer.text':
    'fluhook est libre et open source sous {agpl}, comme {fluxer} lui-même.',
  'footer.disclaimer': 'Aucune affiliation avec Fluxer.',
  'footer.agpl': 'licence AGPL',
  'nav.features': 'Fonctions',
  'nav.how': 'Comment ça marche',
  'nav.oss': 'Open source',
  'nav.app': 'App',
  'hero.cta': 'Voyez ce qu’il fait',
  'feat.eyebrow': 'Fonctions',
  'feat.title': 'Tout ce qu’un message webhook peut porter',
  'f1.t': 'Aperçu en direct',
  'f1.d': 'Le message se rend pendant que vous tapez, exactement comme il arrivera dans le salon — markdown, embeds, emoji jumbo et tout.',
  'f2.t': 'Multi-embed',
  'f2.d': 'Empilez jusqu’à dix embeds riches avec champs, images, pieds de page et couleurs, dans la même grille que Fluxer.',
  'f3.t': 'Vrais emoji',
  'f3.d': 'Les emoji unicode s’affichent en vrais glyphes et les tags <:nom:id> se résolvent en ligne, jumbo quand le message n’est que des emoji.',
  'f4.t': 'Espaces de travail',
  'f4.d': 'Chaque brouillon dans son espace, renommez et changez librement. Tout persiste localement, rien ne quitte le navigateur.',
  'f5.t': 'Sept langues',
  'f5.d': 'L’interface parle English, Português, Español, Deutsch, Français, हिन्दी et Bahasa Indonesia, détectée à l’arrivée.',
  'f6.t': 'Sans pistage',
  'f6.d': 'Pas de comptes, pas de serveurs, pas d’analytique. Les URLs de webhook restent dans votre localStorage et les exports voyagent en JSON brut.',
  'show.eyebrow': 'Rendu exact',
  'show.title': 'Ce que vous tapez est ce qui arrive',
  'show.desc': 'Ce n’est pas une maquette. L’aperçu utilise le même moteur de rendu que celui-ci — markdown, chrome d’embed, emoji et horodatages inclus — donc rien ne vous surprend après l’envoi.',
  'how.eyebrow': 'Comment ça marche',
  'how.title': 'Trois étapes, sans compte',
  's1.t': 'Collez l’URL du webhook',
  's1.d': 'Créez un webhook dans les réglages de votre communauté Fluxer et collez l’URL. Elle ne quitte jamais votre navigateur.',
  's2.t': 'Composez le message',
  's2.d': 'Écrivez le contenu, construisez les embeds, changez nom et avatar. Regardez le rendu exact se mettre à jour en direct.',
  's3.t': 'Envoyez, puis modifiez',
  's3.d': 'Envoyez dans le salon, puis modifiez depuis le même brouillon quand quelque chose doit être corrigé.',
  'oss.title': 'Libre et open source, comme Fluxer lui-même',
  'oss.desc': 'fluhook est AGPL-3.0. Lisez le code, hébergez-le vous-même, ouvrez un ticket ou envoyez une pull request.',
  'foot.tagline': 'Composez de riches messages webhook pour Fluxer, exactement comme ils arriveront.',
  'foot.project': 'Projet',
  'foot.built': 'Construit avec',
  'foot.legal': 'fluhook est libre et open source sous licence AGPL, comme Fluxer lui-même.',
  'foot.affil': 'Sans affiliation avec Fluxer.',

}

const hi: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'प्रयोगात्मक',
  'hero.title': 'Fluxer वेबहुक, विज़ुअल रूप से बनाएं।',
  'hero.tagline':
    'Fluxer webhook संदेश बनाएं और देखें कि वे बिल्कुल कैसे दिखते हैं।',
  'hero.live': 'लाइव प्रीव्यू',
  'hero.multi': 'मल्टी-एम्बेड',
  'hero.tracking': 'कोई ट्रैकिंग नहीं',
  'hero.agpl': 'AGPL ओपन सोर्स',

  'workspace.untitled': 'बिना शीर्षक',
  'workspace.title': 'वर्कस्पेस',
  'workspace.new': 'नया वर्कस्पेस',
  'workspace.rename': 'वर्कस्पेस का नाम बदलें',
  'workspace.delete': 'वर्कस्पेस हटाएं',
  'workspace.exportAll': 'सब एक्सपोर्ट करें',
  'workspace.importAll': 'सब इम्पोर्ट करें',
  'workspace.imported': 'वर्कस्पेस इम्पोर्ट हो गए।',
  'workspace.importFailed':
    'यह फ़ाइल fluhook एक्सपोर्ट नहीं है — fluhook से एक्सपोर्ट की गई JSON फ़ाइल इस्तेमाल करें।',

  'compose.title': 'लिखें',
  'compose.reset': 'रीसेट',

  'field.content': 'संदेश की सामग्री',
  'field.contentPlaceholder': 'अपना संदेश लिखें…',
  'field.markdownSupported': 'markdown समर्थित है',

  'embeds.add': '+ एम्बेड जोड़ें',
  'embeds.max': 'प्रति संदेश अधिकतम {n} एम्बेड।',

  'embed.number': 'एम्बेड {n}',
  'embed.remove': 'हटाएं',
  'embed.title': 'शीर्षक',
  'embed.titlePlaceholder': 'एम्बेड शीर्षक',
  'embed.colour': 'रंग',
  'embed.titleUrl': 'शीर्षक URL',
  'embed.description': 'विवरण',
  'embed.descriptionPlaceholder': 'एम्बेड का मुख्य टेक्स्ट…',
  'embed.authorName': 'लेखक का नाम',
  'embed.authorUrl': 'लेखक URL',
  'embed.authorIconUrl': 'लेखक आइकन URL',
  'embed.imageUrl': 'बड़ी छवि URL',
  'embed.thumbnailUrl': 'थंबनेल URL',
  'embed.footerText': 'फ़ुटर टेक्स्ट',
  'embed.footerIconUrl': 'फ़ुटर आइकन URL',
  'embed.timestamp': 'तिथि और समय',
  'embed.timestampHint': 'ISO तिथि, फ़ुटर के पास दिखाई जाती है',
  'embed.fields': 'फ़ील्ड',
  'embed.addField': '+ फ़ील्ड जोड़ें',
  'embed.fieldName': 'नाम',
  'embed.fieldValue': 'मान',
  'embed.inline': 'इनलाइन',
  'embed.removeField': 'फ़ील्ड हटाएं',

  'preview.channel': '# आपका-चैनल',
  'preview.empty': 'आपके संदेश का प्रीव्यू यहाँ दिखेगा…',
  'preview.today': 'आज',

  'send.title': 'भेजें',
  'send.webhookUrl': 'Webhook URL',
  'send.webhookHint': 'आपके Fluxer इंस्टेंस पर कम्युनिटी सेटिंग्स → Webhooks',
  'send.invalidUrl':
    'यह Fluxer webhook URL नहीं लगता — इसे कम्युनिटी सेटिंग्स → Webhooks से कॉपी करें।',
  'send.saved': 'सहेजे गए',
  'send.send': 'संदेश भेजें',
  'send.sending': 'भेजा जा रहा है…',
  'send.edit': 'भेजा गया संदेश संपादित करें',
  'send.export': 'JSON एक्सपोर्ट करें',
  'send.import': 'JSON इम्पोर्ट करें',
  'send.sent': 'संदेश भेजा गया।',
  'send.sentEditable': 'संदेश भेजा गया — आप इसे नीचे अभी भी संपादित कर सकते हैं।',
  'send.edited': 'संदेश संपादित हुआ।',
  'send.sendFailed': 'भेजा नहीं जा सका। अपना कनेक्शन जांचें और फिर कोशिश करें।',
  'send.networkError': 'नेटवर्क त्रुटि — इंस्टेंस पहुंच से बाहर हो सकता है या ब्राउज़र अनुरोधों को ब्लॉक कर रहा है (CORS)।',
  'send.editFailed':
    'संदेश संपादित नहीं हो सका। अपना कनेक्शन जांचें और फिर कोशिश करें।',
  'send.imported': 'संदेश इम्पोर्ट हुआ।',
  'send.importFailed':
    'यह फ़ाइल fluhook संदेश नहीं है — fluhook से एक्सपोर्ट की गई JSON फ़ाइल इस्तेमाल करें।',
  'send.writeFirst': 'पहले कोई संदेश लिखें या एम्बेड जोड़ें',

  'identity.title': 'पहचान ओवरराइड',
  'identity.name': 'Webhook नाम',
  'identity.nameHint': 'डिफ़ॉल्ट रूप से webhook का अपना नाम इस्तेमाल होता है',
  'identity.namePlaceholder': 'कैप्टन हुक',
  'identity.avatarUrl': 'अवतार URL',

  'picker.reset': 'रीसेट',
  'picker.pick': 'रंग चुनें',
  'picker.colour': 'रंग {hex}',

  'footer.text':
    'fluhook {agpl} के तहत स्वतंत्र और ओपन सोर्स है, बिल्कुल {fluxer} की तरह।',
  'footer.disclaimer': 'Fluxer से कोई संबद्धता नहीं।',
  'footer.agpl': 'AGPL लाइसेंस',
  'nav.features': 'फ़ीचर्स',
  'nav.how': 'कैसे काम करता है',
  'nav.oss': 'ओपन सोर्स',
  'nav.app': 'ऐप',
  'hero.cta': 'देखें यह क्या करता है',
  'feat.eyebrow': 'फ़ीचर्स',
  'feat.title': 'वह सब कुछ जो एक वेबहुक संदेश ले जा सकता है',
  'f1.t': 'लाइव प्रीव्यू',
  'f1.d': 'संदेश टाइप करते ही रेंडर होता है, बिल्कुल वैसे जैसे चैनल में पहुंचेगा — markdown, embeds, जंबो emoji सब।',
  'f2.t': 'मल्टी-embed',
  'f2.d': 'फ़ील्ड, इमेज, फ़ुटर और रंगों के साथ दस तक समृद्ध embeds जोड़ें, उसी ग्रिड में जो Fluxer उपयोग करता है।',
  'f3.t': 'असली emoji',
  'f3.d': 'Unicode emoji असली ग्लिफ़ के रूप में दिखते हैं और custom <:name:id> टैग inline रिज़ॉल्व होते हैं, संदेश सिर्फ़ emoji हो तो जंबो।',
  'f4.t': 'वर्कस्पेस',
  'f4.d': 'हर ड्राफ़्ट अपने workspace में रखें, नाम बदलें और स्विच करें। सब कुछ लोकल रहता है, ब्राउज़र से बाहर कुछ नहीं जाता।',
  'f5.t': 'सात भाषाएं',
  'f5.d': 'इंटरफ़ेस English, Português, Español, Deutsch, Français, हिन्दी और Bahasa Indonesia बोलता है, पहुंचते ही पहचाना जाता है।',
  'f6.t': 'कोई ट्रैकिंग नहीं',
  'f6.d': 'कोई अकाउंट नहीं, कोई सर्वर नहीं, कोई analytics नहीं। वेबहुक URL आपके localStorage में रहते हैं और एक्सपोर्ट सादे JSON में होते हैं।',
  'show.eyebrow': 'सटीक रेंडर',
  'show.title': 'जो आप टाइप करते हैं वही पहुंचता है',
  'show.desc': 'यह कोई मॉकअप नहीं है। प्रीव्यू वही रेंडरर इस्तेमाल करता है जो आप अभी देख रहे हैं — markdown, embed chrome, emoji और timestamps सहित — ताकि भेजने के बाद संदेश में कुछ भी आश्चर्य न करे।',
  'how.eyebrow': 'कैसे काम करता है',
  'how.title': 'तीन कदम, कोई अकाउंट नहीं',
  's1.t': 'वेबहुक URL पेस्ट करें',
  's1.d': 'अपने Fluxer समुदाय सेटिंग्स में वेबहुक बनाएं और URL डालें। यह कभी आपके ब्राउज़र से बाहर नहीं जाता।',
  's2.t': 'संदेश लिखें',
  's2.d': 'कंटेंट लिखें, embeds बनाएं, नाम और avatar बदलें। सटीक रेंडर लाइव अपडेट होते देखें।',
  's3.t': 'भेजें, फिर संपादित करें',
  's3.d': 'चैनल में भेजें, और बाद में कुछ सुधारना हो तो उसी ड्राफ़्ट से संपादित करें।',
  'oss.title': 'स्वतंत्र और ओपन सोर्स, बिल्कुल Fluxer की तरह',
  'oss.desc': 'fluhook AGPL-3.0 है। कोड पढ़ें, खुद चलाएं, issue खोलें या pull request भेजें।',
  'foot.tagline': 'Fluxer के लिए समृद्ध वेबहुक संदेश लिखें, बिल्कुल जैसे वे पहुंचेंगे।',
  'foot.project': 'प्रोजेक्ट',
  'foot.built': 'इससे बना',
  'foot.legal': 'fluhook AGPL लाइसेंस के तहत स्वतंत्र और ओपन सोर्स है, बिल्कुल Fluxer की तरह।',
  'foot.affil': 'Fluxer से कोई संबद्धता नहीं।',

}

const id: Dict = {
  'nav.github': 'GitHub',
  'theme.experimental': 'Eksperimental',
  'hero.title': 'Webhook Fluxer, disusun secara visual.',
  'hero.tagline':
    'Susun pesan webhook Fluxer dan lihat persis tampilannya.',
  'hero.live': 'Pratinjau langsung',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Tanpa pelacakan',
  'hero.agpl': 'Sumber terbuka AGPL',

  'workspace.untitled': 'Tanpa judul',
  'workspace.title': 'Workspace',
  'workspace.new': 'Workspace baru',
  'workspace.rename': 'Ganti nama workspace',
  'workspace.delete': 'Hapus workspace',
  'workspace.exportAll': 'Ekspor semua',
  'workspace.importAll': 'Impor semua',
  'workspace.imported': 'Workspace diimpor.',
  'workspace.importFailed':
    'File itu bukan ekspor fluhook — gunakan file JSON yang diekspor dari fluhook.',

  'compose.title': 'Tulis',
  'compose.reset': 'Atur ulang',

  'field.content': 'Isi pesan',
  'field.contentPlaceholder': 'Tulis pesanmu…',
  'field.markdownSupported': 'mendukung markdown',

  'embeds.add': '+ Tambah embed',
  'embeds.max': 'Maksimal {n} embed per pesan.',

  'embed.number': 'Embed {n}',
  'embed.remove': 'Hapus',
  'embed.title': 'Judul',
  'embed.titlePlaceholder': 'Judul embed',
  'embed.colour': 'Warna',
  'embed.titleUrl': 'URL judul',
  'embed.description': 'Deskripsi',
  'embed.descriptionPlaceholder': 'Teks isi embed…',
  'embed.authorName': 'Nama penulis',
  'embed.authorUrl': 'URL penulis',
  'embed.authorIconUrl': 'URL ikon penulis',
  'embed.imageUrl': 'URL gambar besar',
  'embed.thumbnailUrl': 'URL thumbnail',
  'embed.footerText': 'Teks footer',
  'embed.footerIconUrl': 'URL ikon footer',
  'embed.timestamp': 'Tanggal dan waktu',
  'embed.timestampHint': 'Tanggal ISO, ditampilkan di samping footer',
  'embed.fields': 'Kolom',
  'embed.addField': '+ Tambah kolom',
  'embed.fieldName': 'Nama',
  'embed.fieldValue': 'Nilai',
  'embed.inline': 'Sebaris',
  'embed.removeField': 'Hapus kolom',

  'preview.channel': '# kanalmu',
  'preview.empty': 'Pratinjau pesanmu muncul di sini…',
  'preview.today': 'Hari ini pukul',

  'send.title': 'Kirim',
  'send.webhookUrl': 'URL webhook',
  'send.webhookHint': 'Pengaturan komunitas → Webhooks di instansi Fluxer-mu',
  'send.invalidUrl':
    'Itu tidak tampak seperti URL webhook Fluxer — salin dari Pengaturan komunitas → Webhooks.',
  'send.saved': 'Tersimpan',
  'send.send': 'Kirim pesan',
  'send.sending': 'Mengirim…',
  'send.edit': 'Edit pesan terkirim',
  'send.export': 'Ekspor JSON',
  'send.import': 'Impor JSON',
  'send.sent': 'Pesan terkirim.',
  'send.sentEditable': 'Pesan terkirim — kamu masih bisa mengeditnya di bawah.',
  'send.edited': 'Pesan diedit.',
  'send.sendFailed': 'Gagal mengirim. Periksa koneksimu dan coba lagi.',
  'send.networkError': 'Kesalahan jaringan — instansi mungkin tidak terjangkau atau memblokir permintaan browser (CORS).',
  'send.editFailed':
    'Gagal mengedit pesan. Periksa koneksimu dan coba lagi.',
  'send.imported': 'Pesan diimpor.',
  'send.importFailed':
    'File itu bukan pesan fluhook — gunakan file JSON yang diekspor dari fluhook.',
  'send.writeFirst': 'Tulis pesan atau tambahkan embed dulu',

  'identity.title': 'Timpa identitas',
  'identity.name': 'Nama webhook',
  'identity.nameHint': 'Bawaan memakai nama webhook itu sendiri',
  'identity.namePlaceholder': 'Kapten Hook',
  'identity.avatarUrl': 'URL avatar',

  'picker.reset': 'Atur ulang',
  'picker.pick': 'Pilih warna',
  'picker.colour': 'Warna {hex}',

  'footer.text':
    'fluhook gratis dan sumber terbuka di bawah {agpl}, seperti {fluxer} itu sendiri.',
  'footer.disclaimer': 'Tidak berafiliasi dengan Fluxer.',
  'footer.agpl': 'lisensi AGPL',
  'nav.features': 'Fitur',
  'nav.how': 'Cara kerja',
  'nav.oss': 'Sumber terbuka',
  'nav.app': 'App',
  'hero.cta': 'Lihat apa yang bisa dilakukan',
  'feat.eyebrow': 'Fitur',
  'feat.title': 'Semua yang bisa dibawa pesan webhook',
  'f1.t': 'Pratinjau langsung',
  'f1.d': 'Pesan dirender saat kamu mengetik, persis seperti akan tiba di kanal — markdown, embed, emoji jumbo, semuanya.',
  'f2.t': 'Multi-embed',
  'f2.d': 'Susun hingga sepuluh embed kaya dengan field, gambar, footer dan warna, di grid yang sama yang dipakai Fluxer.',
  'f3.t': 'Emoji asli',
  'f3.d': 'Emoji unicode dirender sebagai glif asli dan tag <:nama:id> ter-resolve inline, jumbo saat pesan hanya emoji.',
  'f4.t': 'Workspace',
  'f4.d': 'Simpan tiap draf di workspace-nya sendiri, ganti nama dan beralih bebas. Semua tersimpan lokal, tidak ada yang keluar dari browser.',
  'f5.t': 'Tujuh bahasa',
  'f5.d': 'Antarmuka berbahasa English, Português, Español, Deutsch, Français, हिन्दी dan Bahasa Indonesia, terdeteksi saat tiba.',
  'f6.t': 'Tanpa pelacakan',
  'f6.d': 'Tanpa akun, tanpa server, tanpa analitik. URL webhook tetap di localStorage kamu dan ekspor berjalan sebagai JSON murni.',
  'show.eyebrow': 'Render persis',
  'show.title': 'Apa yang kamu ketik adalah apa yang tiba',
  'show.desc': 'Ini bukan mockup. Pratinjau composer memakai renderer yang sama yang sedang kamu lihat — markdown, chrome embed, emoji dan timestamp termasuk — jadi tidak ada kejutan setelah pesan terkirim.',
  'how.eyebrow': 'Cara kerja',
  'how.title': 'Tiga langkah, tanpa akun',
  's1.t': 'Tempel URL webhook',
  's1.d': 'Buat webhook di pengaturan komunitas Fluxer kamu dan tempel URL-nya. Tidak pernah keluar dari browser kamu.',
  's2.t': 'Susun pesannya',
  's2.d': 'Tulis konten, bangun embed, timpa nama dan avatar. Lihat render persisnya diperbarui langsung.',
  's3.t': 'Kirim, lalu edit',
  's3.d': 'Kirim ke kanal, lalu edit setelahnya dari draf yang sama saat ada yang perlu diperbaiki.',
  'oss.title': 'Bebas dan sumber terbuka, seperti Fluxer sendiri',
  'oss.desc': 'fluhook adalah AGPL-3.0. Baca kodenya, jalankan sendiri, buka issue atau kirim pull request.',
  'foot.tagline': 'Susun pesan webhook kaya untuk Fluxer, persis seperti mereka akan tiba.',
  'foot.project': 'Proyek',
  'foot.built': 'Dibangun dengan',
  'foot.legal': 'fluhook bebas dan sumber terbuka di bawah lisensi AGPL, seperti Fluxer sendiri.',
  'foot.affil': 'Tidak berafiliasi dengan Fluxer.',

}

const translations: Record<Language, Dict> = { en, pt, es, de, fr, hi, id }

const LANG_KEY = 'fluhook:lang'

function detectLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANG_KEY)
    if (stored && stored in translations) return stored as Language
  } catch {
    // ignore
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en'
  const base = nav.split('-')[0]
  return base in translations ? (base as Language) : 'en'
}

interface I18n {
  lang: Language
  setLang: (lang: Language) => void
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18n>({
  lang: 'en',
  setLang: () => {},
  t: (key) => en[key],
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(detectLanguage)

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // best-effort
    }
    document.documentElement.lang = lang
  }, [lang])

  const t = (key: MessageKey, vars?: Record<string, string | number>) => {
    let str = translations[lang][key] ?? en[key]
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v))
      }
    }
    return str
  }

  return (
    <I18nContext.Provider value={{ lang, setLang: setLangState, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}

export function useT() {
  return useContext(I18nContext).t
}
