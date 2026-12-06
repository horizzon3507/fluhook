import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('export preserves content, names the downloaded format and returns focus', async ({ page }) => {
  await page.goto('/app')
  const text = page.getByLabel('Texto', { exact: false })
  await text.fill('Mensagem de teste **sem envio**')
  await expect(page.locator('.preview-column')).toContainText('Mensagem de teste')
  await expect(page.locator('.json-panel')).not.toBeVisible()
  const trigger = page.getByRole('button', { name: 'Exportar', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Exportar mensagem' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Copiar JSON', exact: true })).toBeVisible()
  await expect(dialog.locator('pre')).toContainText('Mensagem de teste')
  await dialog.getByRole('button', { name: 'fluxer.js', exact: true }).click()
  await expect(dialog.getByRole('button', { name: 'Copiar código', exact: true })).toBeVisible()
  await expect(dialog.locator('pre')).toContainText('Mensagem de teste')
  const downloaded = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Baixar JSON', exact: true }).click()
  const file = await downloaded
  expect(file.suggestedFilename()).toBe('fluhook-payload.json')
  const payload = JSON.parse(await readFile((await file.path())!, 'utf8'))
  expect(payload.content).toBe('Mensagem de teste **sem envio**')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await expect(text).toHaveValue('Mensagem de teste **sem envio**')
})
