import { test, expect } from '@playwright/test'

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`envelopes and editor transition respect ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    const end = page.locator('.home-end')
    await end.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
    await expect(end).toHaveClass(/in-view/)
    await expect(end.locator('.letter-1 svg')).toHaveCSS('animation-name', reducedMotion === 'reduce' ? 'none' : 'float-mail')
    if (reducedMotion === 'no-preference') {
      const letter = end.locator('.letter-1 svg')
      const time = () => letter.evaluate(node => {
        const anim = node.getAnimations().find(a => (a as CSSAnimation).animationName === 'float-mail')
        return { state: anim?.playState, time: anim?.currentTime }
      })
      await expect.poll(async () => (await time()).state).toBe('paused')
      const first = (await time()).time
      await expect.poll(async () => (await time()).time).toBeGreaterThan((first ?? 0) + 10)
    } else {
      await expect.poll(() => end.locator('.letter-1 svg').evaluate(node => node.getAnimations().length)).toBe(0)
    }
    const title = await page.getByLabel('Título do embed 1').inputValue()
    await end.getByRole('button').click()
    await expect(page.locator('.app-shell')).toBeVisible()
    await expect(page.getByLabel('Título do embed 1')).toHaveValue(title)
    await expect(page.locator('.route-wave')).not.toBeInViewport()
    await page.goBack()
    await expect(page.locator('.hero-frame')).toBeVisible()
  })
}

test('editor ocean has no blur filter', async ({ page }) => {
  await page.goto('/app')
  await expect(page.locator('.editor-ocean')).toHaveCSS('filter', 'none')
})

test('birds resume where they stopped after leaving the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const ocean = page.locator('.hero-frame .ocean')
  const time = () => ocean.locator('.flock').first().evaluate(node => Number(node.getAnimations()[0].currentTime))
  await expect.poll(time).toBeGreaterThan(3000)
  await page.locator('#faq-title').evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  await expect(ocean).not.toHaveClass(/running/)
  const stopped = await time()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(ocean).toHaveClass(/running/)
  await expect.poll(time).toBeGreaterThan(stopped)
  expect(await time()).toBeLessThan(stopped + 2000)
})
