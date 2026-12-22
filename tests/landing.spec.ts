import { test, expect } from '@playwright/test'

test('mobile navigation restores focus and reaches the FAQ', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await page.keyboard.press('Tab')
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  await expect(nav.getByRole('link', { name: 'Modelos' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await menu.click()
  await nav.getByRole('link', { name: 'Dúvidas' }).click()
  await expect(page.locator('#faq-title')).toBeInViewport()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('link', { name: 'horyworks' })).toHaveAttribute('href', 'https://hory.one')
})

test('boat crosses the water and stops offscreen or with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const boat = page.locator('.hero-frame .skiff')
  const ocean = page.locator('.hero-frame .ocean')
  await expect(ocean).toHaveClass(/running/)
  await expect(page.locator('.hero-frame .flock svg')).toHaveCount(12)
  await expect(page.getByRole('button', { name: 'Pausar animações' })).toHaveCount(0)
  const position = () => boat.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41)
  const start = await position()
  await expect.poll(position).toBeGreaterThan(start + 8)
  await page.locator('#faq-title').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(ocean).not.toHaveClass(/running/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(ocean).toBeInViewport()
  await expect(ocean).not.toHaveClass(/running/)
  const stopped = await position()
  await page.evaluate(() => new Promise<void>(resolve => {
    let frames = 0
    function check() {
      if (++frames === 8) resolve()
      else requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  }))
  expect(await position()).toBe(stopped)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(position).toBeGreaterThan(stopped)
})

test('keyboard selection updates templates, formats and readable output', async ({ page }) => {
  await page.goto('/')
  const choices = page.getByRole('group', { name: 'Modelos' })
  await choices.getByRole('button', { name: 'Anúncio' }).focus()
  await page.keyboard.press('e')
  await expect(choices.getByRole('button', { name: 'Evento' })).toBeFocused()
  await expect(page.getByLabel('Título do embed 1')).toHaveValue('Encontro da comunidade')
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowLeft')
  await expect(choices.getByRole('button', { name: 'Status' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Ver JSON' })).toBeFocused()

  const formats = page.getByRole('group', { name: 'Formato de exportação' })
  await formats.getByRole('button', { name: 'payload' }).focus()
  await page.keyboard.press('End')
  const python = formats.getByRole('button', { name: 'fluxer.py' })
  await expect(python).toBeFocused()
  await expect(python).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  const output = page.getByRole('region', { name: 'Código em fluxer.py' })
  await expect(output).toBeFocused()
  await expect(output).toContainText('Envio de arquivos indisponível')
})

test('theme search moves focus without changing selection until Enter', async ({ page }) => {
  await page.goto('/')
  const theme = page.getByRole('button', { name: /Tema da prévia/ })
  await theme.focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.type('mi')
  await expect(page.getByRole('option', { name: 'midnight' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(theme).toBeFocused()
  await expect(theme).toHaveAccessibleName('Tema da prévia: dark')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Home')
  await page.keyboard.press('Enter')
  await expect(theme).toHaveAccessibleName('Tema da prévia: light')
  await expect(theme).toBeFocused()
})

test('copy failure is announced and keeps the generated text available', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: () => Promise.reject(new Error('Denied')),
    } })
  })
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'Exportar mensagem' })
  await panel.getByRole('button', { name: 'Copiar JSON' }).click()
  await expect(panel.getByRole('status')).toContainText('Não foi possível copiar')
  await expect(panel.getByRole('region', { name: 'JSON gerado' })).toContainText('Novidades da semana')
  await panel.getByRole('button', { name: 'fluxer.js' }).click()
  await expect(panel.getByRole('status')).toBeEmpty()
})

test('all four exports preserve code when wrapped and announce a successful copy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { document.body.dataset.copied = text },
    } })
  })
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'Exportar mensagem' })
  for (const format of ['payload', 'yuzuha', 'fluxer.js', 'fluxer.py']) {
    await panel.getByRole('button', { name: format, exact: true }).click()
    const output = panel.locator('pre')
    const code = await output.innerText()
    await panel.getByRole('button', { name: /Copiar/ }).click()
    await expect(panel.getByRole('status')).toContainText('copiado')
    expect(await page.locator('body').getAttribute('data-copied')).toBe(code)
    expect(await output.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('nav and template markers follow the pointer without changing the selected template', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const examples = page.locator('.examples')
  await examples.scrollIntoViewIfNeeded()
  await expect(examples).toHaveClass(/\barrived\b/)
  await examples.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
  for (const selector of ['.nav-links', '.examples']) {
    const group = page.locator(selector)
    const marker = group.locator('.pill-marker')
    const items = group.locator('a,button')
    await items.first().hover()
    await expect(marker).toBeVisible()
    await expect(marker).toHaveCSS('transition-property', /transform/)
    const last = items.last()
    await last.hover()
    const matches = (item: typeof last) => expect.poll(async () => {
      const bounds = (await item.boundingBox())!
      const current = (await marker.boundingBox())!
      return Math.abs(bounds.x - current.x) + Math.abs(bounds.width - current.width)
    }).toBeLessThan(2)
    await matches(last)
    await page.mouse.move(0, 0)
    if (selector === '.nav-links') await expect(marker).toBeHidden()
    else {
      await expect(items.first()).toHaveAttribute('aria-pressed', 'true')
      await matches(items.first())
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.examples .pill-marker')).toHaveCSS('transition-duration', '0s')
})

test('a mobile draft keeps its media, identity, options and themes when opened in the editor', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (text: string) => { document.body.dataset.link = text } },
  }))
  await page.goto('/')
  const demo = page.locator('.demo')
  await demo.getByLabel('Nome por mensagem', { exact: false }).fill('Equipe')
  await demo.getByLabel('Título do embed 1').fill('Atualização')
  await demo.getByRole('button', { name: 'Modo escuro do editor' }).click()
  await demo.getByRole('button', { name: 'Miniatura', exact: true }).click()
  const picker = page.waitForEvent('filechooser')
  await demo.getByRole('button', { name: 'Enviar arquivo' }).click()
  await (await picker).setFiles({
    name: 'mini.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'),
  })
  await demo.getByText('Opções de envio').click()
  await demo.getByText('Usuários', { exact: true }).click()
  await page.getByRole('button', { name: 'Evento', exact: true }).click()
  await expect(demo.locator('.canvas-attachment')).toHaveCount(0)
  await page.getByRole('button', { name: 'Anúncio', exact: true }).click()
  await expect(demo.locator('.canvas-attachment')).toHaveCount(1)
  await page.getByRole('button', { name: /Tema da prévia/ }).click()
  await page.getByRole('option', { name: 'midnight' }).click()
  await demo.getByRole('button', { name: 'Copiar link' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-link', /app#\/composer\//)
  const link = await page.locator('body').getAttribute('data-link')
  await demo.getByRole('button', { name: 'Continuar no editor' }).click()
  await expect(page.locator('.app-shell')).toHaveAttribute('data-editor-theme', 'dark')
  await expect(page).toHaveURL(link!)
  await expect(page.locator('.preview-theme-midnight')).toBeVisible()
  await expect(page.locator('.canvas-attachment')).toHaveCount(1)
  const payload = JSON.parse((await page.locator('.json-panel pre').textContent())!)
  expect(payload.username).toBe('Equipe')
  expect(payload.embeds[0].title).toBe('Atualização')
  expect(payload.embeds[0].thumbnail.url).toBe('attachment://mini.png')
  expect(payload.allowed_mentions.parse).toContain('users')
})

test('template edits leave the next section in place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await page.locator('#modelos').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const position = () => page.locator('#temas').evaluate(el => el.getBoundingClientRect().top + scrollY)
    const top = await position()
    for (const choice of await page.locator('.examples button').all()) {
      await choice.click()
      await expect(choice).toHaveCSS('text-decoration-line', 'none')
      expect(await position()).toBeCloseTo(top, 0)
    }
    await page.locator('#modelos .message-options-panel summary').first().click()
    expect(await position()).toBeCloseTo(top, 0)
    await page.getByRole('button', { name: 'Ver JSON' }).click()
    expect(await position()).toBeCloseTo(top, 0)
  }
})

test('switching themes and resizing the preview keep the code section still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 840 })
    await page.goto('/')
    const grip = page.locator('#temas .preview-height-grip')
    await grip.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const position = () => page.locator('#codigo').evaluate(el => el.getBoundingClientRect().top + scrollY)
    const top = await position()
    for (const sample of await page.locator('.theme-samples button').all()) {
      await sample.click()
      await expect(sample).toHaveAttribute('aria-pressed', 'true')
      expect(await position()).toBeCloseTo(top, 0)
    }
    const preview = page.locator('#temas .preview-panel')
    const initial = (await preview.boundingBox())!.height
    for (let i = 0; i < 24; i++) await grip.press('ArrowDown')
    expect((await preview.boundingBox())!.height).toBeGreaterThan(initial)
    expect(await position()).toBeCloseTo(top, 0)
    await grip.press('Enter')
    expect((await preview.boundingBox())!.height).toBe(initial)
  }
})

test('changing export formats keeps the FAQ in place', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 840 })
    await page.goto('/')
    const tabs = page.locator('#codigo .code-format-tabs button')
    await tabs.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    const position = () => page.locator('.questions').evaluate(el => el.getBoundingClientRect().top + scrollY)
    const top = await position()
    for (const tab of await tabs.all()) {
      await tab.click()
      await expect(tab).toHaveAttribute('aria-pressed', 'true')
      expect(await position()).toBeCloseTo(top, 0)
    }
  }
})
