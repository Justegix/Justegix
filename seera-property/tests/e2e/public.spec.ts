import { test, expect } from '@playwright/test'

test('home shows hero and featured listings per area', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Temukan villa impian Anda di Pulau Dewata' })).toBeVisible()
  const grid = page.locator('.grid').first()
  await expect(grid.locator('.card')).toHaveCount(3)
  await page.getByRole('button', { name: 'Ubud' }).click()
  const villages = await grid.locator('.loc').allTextContents()
  expect(villages.length).toBeGreaterThan(0)
  expect(villages.every((v) => v.includes('Ubud'))).toBe(true)
})

test('listings page filters by type and area', async ({ page }) => {
  await page.goto('/listings?type=jual')
  await expect(page.locator('.list-pane .card')).toHaveCount(3)
  await page.locator('select[name=area]').selectOption('Uluwatu')
  await expect(page).toHaveURL(/area=Uluwatu/)
  await expect(page.locator('.list-pane .card')).toHaveCount(1)
})

test('detail page has WhatsApp link and no private data', async ({ page, request }) => {
  await page.goto('/listings/SR-CG01')
  const wa = page.getByRole('link', { name: 'Hubungi via WhatsApp' })
  await expect(wa).toHaveAttribute('href', /^https:\/\/wa\.me\/6281234567890\?text=/)
  const html = await (await request.get('/listings/SR-CG01')).text()
  expect(html).not.toMatch(/real_lat|real_lng|street_address/)
})

test('unknown listing returns 404', async ({ request }) => {
  expect((await request.get('/listings/NOPE')).status()).toBe(404)
})

test('health endpoint', async ({ request }) => {
  const res = await request.get('/api/health')
  expect(res.status()).toBe(200)
  expect(await res.json()).toEqual({ ok: true })
})
