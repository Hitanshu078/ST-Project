import { test, expect, waitForHydration } from '../../support/fixtures'

/**
 * Cross-browser behaviour that only shows up in some engines.
 */
test.describe('UI · cross-browser', () => {
  test('TC-CB-01 input typed right after the page becomes interactive is kept', async ({ page }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-16' })
    await page.goto('/login')
    await waitForHydration(page, { settle: false }) // exactly when a fast user / autofill would type
    await page.getByLabel('Email').fill('early.bird@sehra.test')
    await page.getByLabel('Password').fill('Early#Pass123')
    await page.waitForTimeout(1500)
    await expect(page.getByLabel('Email')).toHaveValue('early.bird@sehra.test')
    await expect(page.getByLabel('Password')).toHaveValue('Early#Pass123')
  })

  test('TC-CB-02 layout: login form is usable at a mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 })
    await page.goto('/login')
    await waitForHydration(page)
    const button = page.getByRole('button', { name: 'Sign in' })
    await expect(button).toBeInViewport()
    const box = await page.getByLabel('Email').boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(375)
  })
})
