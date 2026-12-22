import { test, expect, type Locator, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const mediaUploadChooser = async (page: Page, embed: Locator, name: 'Imagem' | 'Miniatura' | 'Ícone do rodapé') => {
  const chooser = page.waitForEvent('filechooser')
  await embed.getByRole('button', { name, exact: true }).click()
  await embed.getByRole('button', { name: 'Enviar arquivo', exact: true }).click()
  return chooser
}

test('canvas edits update payload and downloaded JSON', async ({ page }) => {
  await page.goto('/app')
  const text = page.getByLabel('Texto da mensagem')
  await text.click()
  await text.fill('Mensagem de teste **sem envio**')

  const output = page.locator('.json-panel pre').first()
  await expect(output).toContainText('Mensagem de teste')
  await page.getByRole('button', { name: 'fluxer.js', exact: true }).click()
  await expect(output).toContainText('Mensagem de teste')
  await expect(page.getByRole('button', { name: 'Copiar código', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'payload', exact: true }).click()
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar', exact: true }).click()
  const file = await downloaded
  expect(file.suggestedFilename()).toBe('fluhook-payload.json')
  const payload = JSON.parse(await readFile((await file.path())!, 'utf8'))
  expect(payload.content).toBe('Mensagem de teste **sem envio**')

  await page.getByRole('button', { name: 'fluxer.py', exact: true }).click()
  const downloadedPython = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar', exact: true }).click()
  const pythonFile = await downloadedPython
  expect(pythonFile.suggestedFilename()).toBe('fluhook-fluxer.py')
  expect(await readFile((await pythonFile.path())!, 'utf8')).toContain('execute_webhook')
  await expect(text).toHaveValue('Mensagem de teste **sem envio**')
  await expect(page.locator('.compact-preview')).toContainText('Mensagem de teste sem envio')

  await page.getByLabel(/Título do embed 1/).fill('t'.repeat(257))
  await expect(page.locator('.canvas-embed').first().locator('.inline-issues')).toContainText('Título do embed passa de 256 caracteres')
})

test('contextual embed settings, insertion and ordering update the payload', async ({ page }) => {
  await page.goto('/app')
  await expect(page.locator('.canvas-insert-row')).toHaveCount(1)
  await page.getByLabel('Nome por mensagem', { exact: false }).fill('Equipe')

  const first = page.locator('.canvas-embed').first()
  await first.getByRole('button', { name: /Configurar embed 1/ }).click()
  const menu = first.locator('.embed-context-menu')
  await expect(menu).toBeVisible()
  await menu.locator('.context-section', { hasText: 'Autor' }).locator('summary').click()
  await menu.getByLabel('Nome do autor').fill('Pessoa')
  await first.getByRole('button', { name: /Configurar embed 1/ }).click()
  await expect(menu).not.toBeVisible()

  await page.locator('.canvas-insert-row button').filter({ hasText: 'embed' }).last().click()
  const added = page.locator('.canvas-embed').nth(1)
  await added.getByLabel(/Título do embed 2/).fill('Segundo embed')
  const grip = added.getByRole('button', { name: /Arrastar embed 2 para reordenar/ })
  await grip.focus()
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(150)

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.username).toBe('Equipe')
  expect(payload.embeds.map((embed: { title: string }) => embed.title)).toEqual(['Segundo embed', 'Deploy concluído'])
  expect(payload.embeds[1].author.name).toBe('Pessoa')
  expect(payload.embeds[1].footer.text).toBe('fluhook')
  expect(payload.embeds[1].fields.map((field: { name: string }) => field.name)).toEqual(['Ambiente', 'Duração'])
})

test('direct embed color, media link choice and empty webhook state work', async ({ page }) => {
  await page.goto('/app')
  await expect(page.getByText('canvas editável', { exact: true })).toHaveCount(0)

  await expect(page.locator('.send-feedback-details')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Enviar webhook' })).toBeDisabled()

  const first = page.locator('.canvas-embed').first()
  const embedBox = (await first.boundingBox())!
  await page.mouse.click(embedBox.x + 2, embedBox.y + embedBox.height / 2)
  await expect(first.locator('.color-popover')).toBeVisible()
  await first.getByRole('button', { name: /Mudar cor do embed 1/ }).click()

  await first.getByRole('button', { name: 'Imagem', exact: true }).click()
  await expect(first.getByRole('button', { name: 'Inserir link', exact: true })).toBeVisible()
  await expect(first.getByRole('button', { name: 'Enviar arquivo', exact: true })).toBeVisible()
  await first.getByRole('button', { name: 'Inserir link', exact: true }).click()
  await first.getByLabel('Link da imagem').fill('https://example.com/capa.png')
  await first.getByRole('button', { name: 'Aplicar', exact: true }).click()

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image.url).toBe('https://example.com/capa.png')
})

test('compact preview mirrors the canvas and owns the theme toggle', async ({ page }) => {
  await page.goto('/app')
  const preview = page.locator('.compact-preview')
  await expect(preview).toBeVisible()
  await expect(preview).toContainText('Deploy concluído')
  await expect(preview.getByLabel(/Título do embed/)).toHaveCount(0)
  await expect(preview.getByRole('button', { name: 'Imagem', exact: true })).toHaveCount(0)

  await page.getByLabel(/Título do embed 1/).fill('Título limpo')
  await expect(preview).toContainText('Título limpo')

  await preview.getByRole('button', { name: /Tema da prévia: dark/ }).click()
  await preview.getByRole('option', { name: 'light', exact: true }).click()
  await expect(preview).toHaveClass(/preview-theme-light/)
})

test('mobile feedback popover stays inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  await page.goto('/app')
  await page.getByLabel('URL do webhook', { exact: false }).fill('invalida')
  const details = page.locator('.send-feedback-details').first()
  await details.locator('summary').click()
  const popover = page.locator('.send-feedback-popover').first()
  await expect(popover).toBeVisible()
  const box = (await popover.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
})

test('clear keeps the webhook target without an example action', async ({ page }) => {
  await page.goto('/app')
  await expect(page.getByRole('button', { name: 'exemplo', exact: true })).toHaveCount(0)
  await page.getByLabel('URL do webhook', { exact: false }).fill('https://fluxer.com/api/v1/webhooks/123456789012345678/token-de-teste')
  await page.getByRole('button', { name: /limpar/i }).click()
  await page.getByRole('button', { name: 'Limpar mensagem', exact: true }).click()
  await expect(page.getByLabel('Texto da mensagem')).toHaveValue('')
  await expect(page.locator('.canvas-embed')).toHaveCount(0)
  await expect(page.getByLabel('URL do webhook', { exact: false })).toHaveValue('https://fluxer.com/api/v1/webhooks/123456789012345678/token-de-teste')
})

test('blank markdown keeps focus, inline fields drag horizontally and bottom popover fits', async ({ page }) => {
  await page.goto('/app')
  const first = page.locator('.canvas-embed').first()
  const firstField = first.locator('.visual-field').nth(0)
  const secondField = first.locator('.visual-field').nth(1)
  const grip = firstField.getByRole('button', { name: /Arrastar campo 1/ })
  const gripBox = (await grip.boundingBox())!
  const targetBox = (await secondField.boundingBox())!
  await page.mouse.move(gripBox.x + gripBox.width / 2, gripBox.y + gripBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 14 })
  await page.mouse.up()
  await page.waitForTimeout(150)

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].fields.map((field: { name: string }) => field.name)).toEqual(['Duração', 'Ambiente'])

  for (let index = 0; index < 5; index += 1) {
    await page.locator('.canvas-insert-row button').filter({ hasText: 'embed' }).last().click()
  }
  const bottomEmbed = page.locator('.canvas-embed').last()
  await bottomEmbed.scrollIntoViewIfNeeded()
  await bottomEmbed.getByRole('button', { name: /Configurar embed 6/ }).click()
  const menu = bottomEmbed.locator('.embed-context-menu')
  await expect(menu).toBeVisible()
  const menuBox = (await menu.boundingBox())!
  const canvasBox = (await page.locator('.editable-chat-canvas').boundingBox())!
  expect(menuBox.y).toBeGreaterThanOrEqual(canvasBox.y)
  expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(canvasBox.y + canvasBox.height)
  await bottomEmbed.getByRole('button', { name: /Configurar embed 6/ }).click()
  await expect(menu).not.toBeVisible()

  await page.getByRole('button', { name: /limpar/i }).click()
  await page.getByRole('button', { name: 'Limpar mensagem', exact: true }).click()
  const text = page.getByLabel('Texto da mensagem')
  await text.click()
  await text.pressSequentially('abc')
  await expect(text).toHaveValue('abc')
})

test('embed media buttons attach local image and thumbnail', async ({ page }) => {
  await page.goto('/app')
  const first = page.locator('.canvas-embed').first()
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

  await (await mediaUploadChooser(page, first, 'Imagem')).setFiles({ name: 'capa.png', mimeType: 'image/png', buffer: png })
  await expect(first.locator('.preview-image-frame img')).toBeVisible()

  await (await mediaUploadChooser(page, first, 'Miniatura')).setFiles({ name: 'mini.png', mimeType: 'image/png', buffer: png })
  await expect(first.locator('.preview-thumbnail')).toBeVisible()

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image.url).toBe('attachment://capa.png')
  expect(payload.embeds[0].thumbnail.url).toBe('attachment://mini.png')
  expect(payload.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual(['capa.png', 'mini.png'])
})

test('replacing or deleting embed media keeps attachments in sync', async ({ page }) => {
  await page.goto('/app')
  const first = page.locator('.canvas-embed').first()
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

  await (await mediaUploadChooser(page, first, 'Imagem')).setFiles({ name: 'capa.png', mimeType: 'image/png', buffer: png })

  await first.getByRole('button', { name: 'Miniatura', exact: true }).click()
  await first.getByRole('button', { name: 'Inserir link' }).click()
  await first.getByLabel('Link da miniatura').fill('attachment://capa.png')
  await first.getByRole('button', { name: 'Aplicar' }).click()

  await (await mediaUploadChooser(page, first, 'Imagem')).setFiles({ name: 'nova.png', mimeType: 'image/png', buffer: png })

  let payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image.url).toBe('attachment://nova.png')
  expect(payload.embeds[0].thumbnail.url).toBe('attachment://capa.png')
  expect(payload.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual(['capa.png', 'nova.png'])

  await page.getByRole('button', { name: 'Remover nova.png', exact: true }).click()
  payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image).toBeUndefined()
  expect(payload.embeds[0].thumbnail.url).toBe('attachment://capa.png')
  expect(payload.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual(['capa.png'])

  await page.getByRole('button', { name: 'Remover capa.png', exact: true }).click()
  payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].thumbnail).toBeUndefined()
  expect(payload.attachments).toBeUndefined()
})

test('media picker rejects unsupported images and attachment names stay unique', async ({ page }) => {
  await page.goto('/app')
  const first = page.locator('.canvas-embed').first()
  const bytes = Buffer.from('teste')

  const mediaPicker = await mediaUploadChooser(page, first, 'Imagem')
  expect(await mediaPicker.element().getAttribute('accept')).toContain('.png')
  expect(await mediaPicker.element().evaluate((input) => (input as HTMLInputElement).multiple)).toBe(false)
  await mediaPicker.setFiles({ name: 'vetor.svg', mimeType: 'image/svg+xml', buffer: bytes })
  await page.getByRole('alert', { name: 'falha ao enviar' }).click()
  await expect(page.locator('.send-feedback-popover').filter({ hasText: 'PNG, JPG, JPEG, WebP ou GIF' })).toBeVisible()

  const attachmentChooser = page.waitForEvent('filechooser')
  await page.locator('.canvas-insert-row button').filter({ hasText: 'anexo' }).click()
  await (await attachmentChooser).setFiles([
    { name: 'mesmo.png', mimeType: 'image/png', buffer: bytes },
    { name: 'mesmo.png', mimeType: 'image/png', buffer: bytes },
  ])

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image).toBeUndefined()
  expect(payload.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual(['mesmo.png', 'mesmo-2.png'])

  await page.getByRole('button', { name: 'fluxer.js', exact: true }).click()
  await expect(page.locator('.json-panel pre')).toContainText('readFileSync("mesmo.png")')
  await expect(page.locator('.json-panel pre')).toContainText('readFileSync("mesmo-2.png")')
})

test('same-name media replacement keeps the original path in exported code', async ({ page }) => {
  await page.goto('/app')
  const first = page.locator('.canvas-embed').first()
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

  for (let index = 0; index < 2; index += 1) {
    await (await mediaUploadChooser(page, first, 'Imagem')).setFiles({ name: 'capa.png', mimeType: 'image/png', buffer: png })
  }

  const payload = JSON.parse((await page.locator('.json-panel pre').first().textContent())!)
  expect(payload.embeds[0].image.url).toBe('attachment://capa-2.png')
  expect(payload.attachments.map((attachment: { filename: string }) => attachment.filename)).toEqual(['capa-2.png'])

  await page.getByRole('button', { name: 'fluxer.js', exact: true }).click()
  await expect(page.locator('.json-panel pre')).toContainText('readFileSync("capa.png")')
  await expect(page.locator('.json-panel pre')).toContainText('filename: "capa-2.png"')

  await page.getByRole('button', { name: 'fluxer.py', exact: true }).click()
  await expect(page.locator('.json-panel pre')).toContainText('"source": "capa.png"')
  await expect(page.locator('.json-panel pre')).toContainText('"filename": "capa-2.png"')
})

test('restored duplicate attachment names do not block sending without embed references', async ({ page }) => {
  const data = Buffer.from('teste').toString('base64url')
  const shared = {
    v: 1,
    message: {},
    attachments: [
      { id: 'a', name: 'mesmo.png', type: 'image/png', lastModified: 1, description: '', data },
      { id: 'b', name: 'mesmo.png', type: 'image/png', lastModified: 1, description: '', data },
    ],
  }
  const encoded = Buffer.from(JSON.stringify(shared)).toString('base64url')

  await page.goto(`/app#/composer/${encoded}`)
  await page.getByPlaceholder('https://fluxer.com/api/v1/webhooks/…').fill('https://fluxer.com/api/v1/webhooks/123/token')
  await expect(page.getByRole('button', { name: /enviar webhook/i })).toBeEnabled()
})

test('editor shortcuts preserve the draft and Escape restores focus in nested controls', async ({ page }) => {
  await page.goto('/app')
  await expect(page.locator('.share-copy-button')).toBeEnabled()
  const url = page.url()
  await page.keyboard.press('Tab')
  const jumps = page.getByRole('navigation', { name: 'Atalhos do editor' })
  await expect(jumps.getByRole('button', { name: 'Mensagem' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('#destino')).toBeFocused()
  await expect(page).toHaveURL(url)

  const trigger = page.getByRole('button', { name: 'Configurar embed 1' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog', { name: 'Configurações do embed 1' })
  await expect(panel).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(panel.getByRole('button', { name: 'Fechar configurações' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Cor hexadecimal')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel.getByRole('button', { name: 'Escolher cor do embed' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()

  const image = page.getByRole('button', { name: 'Imagem', exact: true })
  await image.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Inserir link' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(image).toBeFocused()
})

test('editor keeps the share link available when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: () => Promise.reject(new Error('Denied')),
    } })
  })
  await page.goto('/app')
  await page.getByRole('button', { name: 'Copiar link vivo' }).click()
  await expect(page.locator('#destino [role=status]')).toContainText('Não foi possível copiar')
  await expect(page.getByLabel('Selecione o link manualmente')).toHaveValue(page.url())
})

test('footer icon accepts an upload and releases it when replaced by a link', async ({ page }) => {
  await page.goto('/app')
  const embed = page.locator('.canvas-embed').first()
  const chooser = await mediaUploadChooser(page, embed, 'Ícone do rodapé')
  await chooser.setFiles({
    name: 'icone.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'),
  })
  const output = page.locator('.json-panel pre')
  await expect(output).toContainText('attachment://icone.png')
  await expect(page.locator('.preview-footer img')).toHaveAttribute('src', /^blob:/)
  await embed.getByRole('button', { name: 'Ícone do rodapé', exact: true }).click()
  await embed.getByRole('button', { name: 'Inserir link' }).click()
  await embed.getByLabel('Link do ícone do rodapé').fill('https://example.com/logo.png')
  await embed.getByRole('button', { name: 'Aplicar' }).click()
  const payload = JSON.parse((await output.textContent())!)
  expect(payload.embeds[0].footer.icon_url).toBe('https://example.com/logo.png')
  expect(payload.attachments).toBeUndefined()
})

test('editor ocean covers the viewport without pushing the toolbar down', async ({ page }) => {
  await page.goto('/app')
  for (const viewport of [{ width: 1920, height: 970 }, { width: 390, height: 740 }]) {
    await page.setViewportSize(viewport)
    const ocean = page.locator('.editor-ocean')
    await expect(ocean).toHaveCSS('position', 'fixed')
    expect(await ocean.boundingBox()).toEqual({ x: 0, y: 0, ...viewport })
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(viewport.height)
    expect((await page.locator('.composer-toolbar').boundingBox())!.y).toBeLessThan(32)
  }
})

test('webhook identity stays out of the payload and each override clears independently', async ({ page }) => {
  const id = '123456789012345678'
  const endpoint = `https://fluxer.com/api/v1/webhooks/${id}/token-de-teste`
  await page.route(endpoint, route => route.fulfill({
    headers: { 'Access-Control-Allow-Origin': '*' },
    json: { id, name: 'Equipe', avatar: 'foto' },
  }))
  await page.route('https://fluxerusercontent.com/**', route => route.fulfill({ path: 'public/logo.svg' }))
  await page.goto('/app')
  const username = page.getByLabel('Nome por mensagem', { exact: false })
  const avatar = page.getByLabel('Avatar por mensagem', { exact: true })
  const names = page.locator('.message-meta strong')
  const photos = page.locator('.avatar-preview img')
  const output = page.locator('.json-panel pre')
  await expect(username).toHaveValue('')
  await page.getByLabel('URL do webhook', { exact: false }).fill(endpoint)
  await expect(names).toHaveText(['Equipe', 'Equipe'])
  await expect(photos).toHaveCount(2)
  await expect(output).not.toContainText('"username"')
  await expect(output).not.toContainText('"avatar_url"')
  await username.fill('Manual')
  await expect(names).toHaveText(['Manual', 'Manual'])
  await expect(photos.first()).toHaveAttribute('src', /avatars.*foto/)
  await avatar.fill(new URL('/logo.svg', page.url()).href)
  await username.fill('')
  await expect(names).toHaveText(['Equipe', 'Equipe'])
  await expect(photos.first()).toHaveAttribute('src', /logo.svg/)
  await avatar.fill('')
  await expect(photos.first()).toHaveAttribute('src', /avatars.*foto/)
  await page.getByLabel('URL do webhook', { exact: false }).fill('')
  await expect(photos).toHaveCount(0)
})

test('avatar file becomes a fetchable thumbnail without a message attachment', async ({ page }) => {
  await page.goto('/app')
  const picker = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Enviar avatar' }).click()
  await (await picker).setFiles('public/social-card.png')
  await expect(page.locator('.avatar-preview img')).toHaveCount(2)
  await expect.poll(() => page.locator('.avatar-preview img').first().evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  const payload = JSON.parse((await page.locator('.json-panel pre').textContent())!)
  expect(payload.avatar_url).toContain('/avatar/')
  expect(payload.avatar_url.length).toBeLessThanOrEqual(2048)
  expect(payload.attachments).toBeUndefined()
})
