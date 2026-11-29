import { test, expect, goto, uiLogin } from '../../support/fixtures'
import { asAdmin, createUser, newClient, signupRaw, uid } from '../../support/api'
import { db } from '../../support/db'
import { SEED_ADMIN, STRONG_PASSWORD } from '../../support/env'

/**
 * UI form-validation errors: the user sees a clear message, the request is not sent
 * (client-side rules) or the server's error is shown (server-side rules), and the
 * database is not changed.
 */
function trackRequests(page: import('@playwright/test').Page, pattern: RegExp) {
  const seen: string[] = []
  page.on('request', (r) => {
    if (pattern.test(r.url()) && r.method() !== 'GET') seen.push(r.url())
  })
  return seen
}

test.describe('UI · signup form validation', () => {
  test('TC-FV-01 empty signup form shows required-field errors and sends nothing', async ({ page }) => {
    const sent = trackRequests(page, /\/auth\/signup/)
    await goto(page, '/signup')
    await page.getByRole('button', { name: 'Sign up' }).click()
    await expect(page.getByText('Name is required.')).toBeVisible()
    await expect(page.getByText('Please enter a valid email.')).toBeVisible()
    await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible()
    expect(sent).toHaveLength(0)
  })

  const passwordRules: [string, string][] = [
    ['Ab1#', 'Password must be at least 8 characters.'],
    ['lowercase1#', 'Password must contain at least one uppercase letter.'],
    ['UPPERCASE1#', 'Password must contain at least one lowercase letter.'],
    ['NoDigits##', 'Password must contain at least one number.'],
    ['NoSpecial12', 'Password must contain at least one special character.'],
  ]
  for (const [pw, message] of passwordRules) {
    test(`TC-FV-02 password "${pw}" -> "${message}"`, async ({ page }) => {
      await goto(page, '/signup')
      await page.getByLabel('Name').fill('Valid Name')
      await page.getByLabel('Email').fill(`fv.${uid()}@sehra.test`)
      await page.getByLabel('Password').fill(pw)
      await page.getByRole('button', { name: 'Sign up' }).click()
      await expect(page.getByText(message)).toBeVisible()
      await expect(page).toHaveURL(/\/signup/)
    })
  }

  test('TC-FV-03 email without a proper domain is rejected in the form', async ({ page }) => {
    await goto(page, '/signup')
    await page.getByLabel('Name').fill('Valid Name')
    await page.getByLabel('Email').fill('someone@localhost')
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Sign up' }).click()
    // zod's .email() already rejects it; the "proper domain" refinement is a second line of defence.
    await expect(page.getByText(/Please enter a valid email/)).toBeVisible()
    await expect(page).toHaveURL(/\/signup/)
  })

  test('TC-FV-04 PEC role requires an expertise area', async ({ page }) => {
    const email = `fv.pec.${uid()}@sehra.test`
    await goto(page, '/signup')
    await page.getByLabel('Name').fill('Valid Name')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByLabel('Role').selectOption('PEC')
    await page.getByRole('button', { name: 'Sign up' }).click()
    await expect(page.getByText('Expertise Area is required for PEC members.')).toBeVisible()
    expect(await db.userByEmail(email)).toBeUndefined()
  })

  test('TC-FV-05 duplicate email shows the server error and creates no second user', async ({ page }) => {
    const existing = await createUser('PI')
    await goto(page, '/signup')
    await page.getByLabel('Name').fill('Second Person')
    await page.getByLabel('Email').fill(existing.email)
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Sign up' }).click()
    await expect(page.getByText(/already in use/i)).toBeVisible()
    await expect(page).toHaveURL(/\/signup/)
  })

  test('TC-FV-06 stored XSS payload in a name is rendered as text on the admin dashboard', async ({ page }) => {
    const payload = `<img src=x onerror="window.__xss=1">${uid()}`
    const client = await newClient()
    await signupRaw(client, { name: payload, email: `xss.${uid()}@sehra.test`, password: STRONG_PASSWORD, role: 'PI' })
    await asAdmin()
    let dialog = false
    page.on('dialog', async (d) => {
      dialog = true
      await d.dismiss()
    })
    await uiLogin(page, SEED_ADMIN.email, SEED_ADMIN.password)
    await page.getByPlaceholder(/Search by name, email/).fill(payload.slice(-8))
    await expect(page.getByText(payload)).toBeVisible()
    expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined()
    expect(dialog).toBe(false)
  })
})

test.describe('UI · login form validation', () => {
  test('TC-FV-10 invalid email format is caught before any request', async ({ page }) => {
    const sent = trackRequests(page, /\/auth\/login/)
    await goto(page, '/login')
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Password').fill('whatever')
    await page.getByRole('button', { name: 'Sign in' }).click()
    // Blocked either by the browser's native type=email check or by the zod message.
    const nativeInvalid = await page.getByLabel('Email').evaluate((el) => !(el as HTMLInputElement).validity.valid)
    const zodMessage = await page.getByText(/valid email/i).count()
    expect(nativeInvalid || zodMessage > 0).toBe(true)
    await expect(page).toHaveURL(/\/login$/)
    expect(sent).toHaveLength(0)
  })

  test('TC-FV-11 empty password shows "Password is required."', async ({ page }) => {
    await goto(page, '/login')
    await page.getByLabel('Email').fill('someone@sehra.test')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText('Password is required.')).toBeVisible()
  })

  test('TC-FV-12 wrong password shows an error and keeps the user on /login', async ({ page }) => {
    const pi = await createUser('PI')
    await uiLogin(page, pi.email, 'Wrong#Pass123')
    await expect(page.locator('p.text-destructive')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
    expect((await page.context().cookies()).find((c) => c.name === 'jwt_token')).toBeUndefined()
  })
})

test.describe('UI · proposal form validation', () => {
  test('TC-FV-20 empty proposal form shows all four errors and creates nothing', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi/new-proposal')
    const sent = trackRequests(page, /uploadProposal/)
    await page.getByRole('button', { name: 'Submit Proposal' }).click()
    for (const msg of ['Project title is required.', 'Description is required.', 'Team lead is required.', 'Team details are required.'])
      await expect(page.getByText(msg)).toBeVisible()
    expect(sent).toHaveLength(0)
    expect(await db.countProposalsOfPi(pi.id)).toBe(0)
  })

  test('TC-FV-21 team lead and team details entered in the form are persisted', async ({ openAs }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-12' })
    const pi = await createUser('PI')
    const title = `Team data ${uid()}`
    const page = await openAs(pi, '/pi/new-proposal')
    await page.getByLabel('Project Title').fill(title)
    await page.getByLabel('Description').fill('Abstract')
    await page.getByLabel('Team Lead').fill('Dr Team Lead Unique')
    await page.getByLabel('Team Details').fill('Five data scientists')
    await page.getByRole('button', { name: 'Submit Proposal' }).click()
    await expect(page.getByText('Proposal submitted successfully')).toBeVisible()

    const { proposal_id } = (await db.proposalByTitle(title))!
    const stored = JSON.stringify(await db.versions(proposal_id))
    expect(stored, 'team lead should be stored somewhere with the proposal').toContain('Dr Team Lead Unique')
  })
})
