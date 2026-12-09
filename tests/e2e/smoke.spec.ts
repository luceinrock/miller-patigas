import { expect, test } from '@playwright/test'

async function openHueCircle(page: import('@playwright/test').Page) {
  const fold = page.locator('details.hue-fold')
  if (!(await fold.getAttribute('open'))) {
    await fold.locator('summary').click()
    await expect(fold).toHaveAttribute('open', '')
  }
}

async function openPlaneGrayscaleControls(page: import('@playwright/test').Page) {
  const fold = page.locator('details').filter({ hasText: 'Planes, grayscale, draw order' })
  await fold.locator('summary').click()
  await expect(fold).toHaveAttribute('open', '')
}

test.describe('Milestone 1 UI smoke', () => {
  test('app loads workbench regions', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('banner')).toContainText('Miller-Patigas Color Culler')
    await expect(page.locator('summary', { hasText: '11-hue circle' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Plane matrix · grill' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Culled palette' })).toBeVisible()
  })

  test('select hue adds plane and updates culled palette', async ({ page }) => {
    await page.goto('/')
    await openHueCircle(page)
    const status = page.getByRole('status')

    await page.getByRole('button', { name: /Red,/ }).click()

    await expect(status).toContainText(/Culled total:/)
    await expect
      .poll(async () => {
        const text = await status.innerText()
        const match = text.match(/Culled total:\s*(\d+)/)
        return match ? Number(match[1]) : 0
      })
      .toBeGreaterThan(0)

    const culled = page.getByRole('list', { name: 'Culled colors, compact view' })
    await expect(culled).toBeVisible()
    await expect.poll(() => culled.getByRole('listitem').count()).toBeGreaterThan(0)
  })

  test('grill transform changes automatic cull count', async ({ page }) => {
    await page.goto('/')
    await openHueCircle(page)
    await page.getByRole('button', { name: /Red,/ }).click()

    const status = page.getByRole('status')
    const readAutomatic = async (): Promise<number> => {
      const text = await status.innerText()
      const match = text.match(/Automatic:\s*(\d+)/)
      return match ? Number(match[1]) : 0
    }

    const base = await readAutomatic()
    expect(base).toBeGreaterThan(0)

    const grill = page.getByRole('group', { name: 'Grill' })
    await grill.getByLabel('Rotation (°)').fill('120')

    await expect.poll(readAutomatic).not.toBe(base)
  })

  test('grayscale visibility affects culling', async ({ page }) => {
    await page.goto('/')
    await openHueCircle(page)
    await page.getByRole('button', { name: /Red,/ }).click()

    const status = page.getByRole('status')
    const readTotal = async (): Promise<number> => {
      const text = await status.innerText()
      const match = text.match(/Culled total:\s*(\d+)/)
      return match ? Number(match[1]) : 0
    }

    const withGray = await readTotal()

    await openPlaneGrayscaleControls(page)
    const gray = page.getByRole('group', { name: 'Grayscale layer' })
    await gray.getByRole('checkbox', { name: /Visible/ }).setChecked(false)

    await expect.poll(readTotal).toBeLessThanOrEqual(withGray)
    await expect(gray.getByRole('checkbox', { name: /Visible/ })).not.toBeChecked()
  })

  test('save and reload restores workspace', async ({ page }) => {
    await page.goto('/')
    await openHueCircle(page)
    await page.getByRole('button', { name: /Blue,/ }).click()

    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('status')).toContainText('Saved')

    await page.reload()

    await expect(page.getByRole('status')).toContainText(/Restored/)
    await expect(page.getByRole('button', { name: /Blue,/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('export JSON and CSS from dialog', async ({ page }) => {
    await page.goto('/')
    await openHueCircle(page)
    await page.getByRole('button', { name: /Red,/ }).click()
    await expect
      .poll(async () => {
        const text = await page.getByRole('status').innerText()
        const match = text.match(/Culled total:\s*(\d+)/)
        return match ? Number(match[1]) : 0
      })
      .toBeGreaterThan(0)

    await page.getByRole('button', { name: 'Export' }).click()
    await expect(page.getByRole('dialog', { name: 'Export' })).toBeVisible()

    const jsonDownload = page.waitForEvent('download')
    await page.getByRole('button', { name: /JSON \(workspace/ }).click()
    const json = await jsonDownload
    expect(json.suggestedFilename()).toMatch(/\.json$/i)

    await page.getByRole('button', { name: 'Export' }).click()
    const cssDownload = page.waitForEvent('download')
    await page.getByRole('button', { name: /CSS variables/ }).click()
    const css = await cssDownload
    expect(css.suggestedFilename()).toMatch(/\.css$/i)
  })
})