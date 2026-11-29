import { test as base, expect, type Browser, type Page } from '@playwright/test'
import { loginClient, type TestUser } from './api'

/**
 * Navigate and wait until React has hydrated the server-rendered page.
 * Interacting earlier hits plain HTML forms (see BUG-03: they submit as GET and leak
 * the password into the URL), which is not what the tests mean to exercise.
 */
export async function goto(page: Page, path: string) {
  await page.goto(path)
  await waitForHydration(page)
}

export async function waitForHydration(page: Page, { settle = true } = {}) {
  await page.waitForFunction(
    () => (window as any).__TSR_ROUTER__ !== undefined && (window as any).$_TSR === undefined,
    null,
    { timeout: 45_000 },
  )
  // In WebKit the form is still replaced ~100-300 ms after hydration, discarding input
  // typed in that window (BUG-16, covered by TC-CB-01). Wait for the page to settle.
  if (!settle) return
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
  // Measured window is up to ~300 ms after hydration on an idle machine; it stretches under
  // parallel load, so give WebKit a fixed extra margin.
  if (page.context().browser()?.browserType().name() === 'webkit') await page.waitForTimeout(1_000)
}

/** A page whose browser context already holds the user's session cookie. */
async function openAs(browser: Browser, user: TestUser, path: string): Promise<Page> {
  const client = await loginClient(user.email, user.password)
  const storageState = await client.storageState()
  await client.dispose()
  const context = await browser.newContext({ storageState })
  const page = await context.newPage()
  await goto(page, path)
  return page
}

/** Log in through the real login form. */
export async function uiLogin(page: Page, email: string, password: string) {
  await goto(page, '/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

export const test = base.extend<{ openAs: (user: TestUser, path: string) => Promise<Page> }>({
  openAs: async ({ browser }, use) => {
    const pages: Page[] = []
    await use(async (user, path) => {
      const p = await openAs(browser, user, path)
      pages.push(p)
      return p
    })
    for (const p of pages) await p.context().close()
  },
})

/** Tag a test with the bug it exposes so the report can link failures to bug reports. */
export function bug(id: string) {
  test.info().annotations.push({ type: 'bug', description: id })
}

export { expect }
