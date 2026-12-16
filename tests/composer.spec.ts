import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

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

  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar JSON', exact: true }).click()
  const file = await downloaded
  expect(file.suggestedFilename()).toBe('fluhook-payload.json')
  const payload = JSON.parse(await readFile((await file.path())!, 'utf8'))
  expect(payload.content).toBe('Mensagem de teste **sem envio**')
  await expect(text).toContainText('Mensagem de teste sem envio')

  await page.getByLabel(/Título do embed 1/).fill('t'.repeat(257))
  await expect(page.locator('.canvas-embed').first().locator('.inline-issues')).toContainText('Título do embed passa de 256 caracteres')
})

test('contextual embed settings, insertion and ordering update the payload', async ({ page }) => {
  await page.goto('/app')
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

test('clear keeps the webhook target and example restores the guided content', async ({ page }) => {
  await page.goto('/app')
  await page.getByLabel('URL do webhook', { exact: false }).fill('https://fluxer.com/api/v1/webhooks/123456789012345678/token-de-teste')
  await page.getByRole('button', { name: /limpar/ }).click()
  await expect(page.getByLabel('Texto da mensagem')).toHaveValue('')
  await expect(page.locator('.canvas-embed')).toHaveCount(0)
  await expect(page.getByLabel('URL do webhook', { exact: false })).toHaveValue('https://fluxer.com/api/v1/webhooks/123456789012345678/token-de-teste')

  await page.getByRole('button', { name: 'exemplo', exact: true }).click()
  await expect(page.getByLabel('Texto da mensagem')).toContainText('olá do fluhook')
  await expect(page.locator('.canvas-embed')).toHaveCount(1)
})
