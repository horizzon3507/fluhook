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
  'hero.title': 'Hook your community.',
  'hero.tagline':
    'Compose webhook messages for Fluxer and see exactly how they render. Requests go straight from your browser to your instance. No accounts, no tracking.',
  'hero.live': 'Live preview',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'No tracking',
  'hero.agpl': 'AGPL open source',

  'workspace.untitled': 'Untitled',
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
}

export type MessageKey = keyof typeof en

type Dict = Record<MessageKey, string>

const pt: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'Pesca a tua comunidade.',
  'hero.tagline':
    'Componha mensagens de webhook para o Fluxer e veja exatamente como elas renderizam. Os envios vão direto do seu navegador para a sua instância. Sem contas, sem rastreamento.',
  'hero.live': 'Preview ao vivo',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sem rastreamento',
  'hero.agpl': 'Código aberto AGPL',

  'workspace.untitled': 'Sem título',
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
}

const es: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'Engancha a tu comunidad.',
  'hero.tagline':
    'Redacta mensajes de webhook para Fluxer y mira exactamente cómo se ven. Los envíos van directo de tu navegador a tu instancia. Sin cuentas, sin rastreo.',
  'hero.live': 'Vista previa en vivo',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sin rastreo',
  'hero.agpl': 'Código abierto AGPL',

  'workspace.untitled': 'Sin título',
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
}

const de: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'Hake deine Community ein.',
  'hero.tagline':
    'Verfasse Webhook-Nachrichten für Fluxer und sieh genau, wie sie aussehen. Die Anfragen gehen direkt von deinem Browser an deine Instanz. Keine Konten, kein Tracking.',
  'hero.live': 'Live-Vorschau',
  'hero.multi': 'Multi-Embed',
  'hero.tracking': 'Kein Tracking',
  'hero.agpl': 'AGPL Open Source',

  'workspace.untitled': 'Unbenannt',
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
}

const fr: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'Accrochez votre communauté.',
  'hero.tagline':
    'Rédigez des messages webhook pour Fluxer et voyez exactement leur rendu. Les requêtes vont directement de votre navigateur à votre instance. Sans compte, sans pistage.',
  'hero.live': 'Aperçu en direct',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Sans pistage',
  'hero.agpl': 'Open source AGPL',

  'workspace.untitled': 'Sans titre',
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
}

const hi: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'अपनी कम्युनिटी को जोड़ें।',
  'hero.tagline':
    'Fluxer के लिए webhook संदेश बनाएं और देखें कि वे बिल्कुल कैसे दिखते हैं। अनुरोध सीधे आपके ब्राउज़र से आपके इंस्टेंस पर जाते हैं। कोई खाता नहीं, कोई ट्रैकिंग नहीं।',
  'hero.live': 'लाइव प्रीव्यू',
  'hero.multi': 'मल्टी-एम्बेड',
  'hero.tracking': 'कोई ट्रैकिंग नहीं',
  'hero.agpl': 'AGPL ओपन सोर्स',

  'workspace.untitled': 'बिना शीर्षक',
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
}

const id: Dict = {
  'nav.github': 'GitHub',
  'hero.title': 'Kaitkan komunitasmu.',
  'hero.tagline':
    'Susun pesan webhook untuk Fluxer dan lihat persis tampilannya. Permintaan langsung dari browsermu ke instansimu. Tanpa akun, tanpa pelacakan.',
  'hero.live': 'Pratinjau langsung',
  'hero.multi': 'Multi-embed',
  'hero.tracking': 'Tanpa pelacakan',
  'hero.agpl': 'Sumber terbuka AGPL',

  'workspace.untitled': 'Tanpa judul',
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
