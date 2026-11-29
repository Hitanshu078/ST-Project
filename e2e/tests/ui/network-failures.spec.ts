import { test, expect, goto, uiLogin } from '../../support/fixtures'
import { as, createUser, flow, uid } from '../../support/api'
import { db, one } from '../../support/db'
import { STRONG_PASSWORD } from '../../support/env'
import { expandCard, proposalCard, coordinatorTab } from '../../support/ui'

/**
 * UI · network failures, simulated in the browser with page.route() / setOffline():
 * aborted connections, 5xx responses, slow responses and going offline. The app should
 * tell the user, keep their input, avoid duplicate writes and leave the DB consistent.
 */
test.describe('UI · network failures', () => {
  test('TC-NF-01 login while the auth service is unreachable shows an error', async ({ page }) => {
    const pi = await createUser('PI')
    await page.route('**/auth/login', (r) => r.abort('connectionrefused'))
    await uiLogin(page, pi.email, pi.password)
    await expect(page.locator('p.text-destructive')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByLabel('Email')).toHaveValue(pi.email)
  })

  test('TC-NF-02 login answered with HTTP 500 shows an error', async ({ page }) => {
    const pi = await createUser('PI')
    await page.route('**/auth/login', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"Internal Server Error"}' }))
    await uiLogin(page, pi.email, pi.password)
    await expect(page.locator('p.text-destructive')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
  })

  test('TC-NF-03 signup with the network down creates no account and shows an error', async ({ page }) => {
    const email = `nf.${uid()}@sehra.test`
    await goto(page, '/signup')
    await page.route('**/auth/signup', (r) => r.abort('internetdisconnected'))
    await page.getByLabel('Name').fill('Offline User')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Sign up' }).click()
    await expect(page.locator('p.text-destructive')).toBeVisible()
    await expect(page).toHaveURL(/\/signup/)
    expect(await db.userByEmail(email)).toBeUndefined()
  })

  test('TC-NF-04 proposal submit fails (connection reset): error shown, input kept, nothing stored', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi/new-proposal')
    await page.route('**/api/pi/uploadProposal', (r) => r.abort('connectionreset'))
    const title = `Lost ${uid()}`
    await page.getByLabel('Project Title').fill(title)
    await page.getByLabel('Description').fill('Will not arrive')
    await page.getByLabel('Team Lead').fill('Lead')
    await page.getByLabel('Team Details').fill('Team')
    await page.getByRole('button', { name: 'Submit Proposal' }).click()
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toBeVisible()
    await expect(page.getByLabel('Project Title')).toHaveValue(title)
    expect(await db.countProposalsOfPi(pi.id)).toBe(0)
  })

  test('TC-NF-05 slow network: double-clicking Submit creates exactly one proposal', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi/new-proposal')
    await page.route('**/api/pi/uploadProposal', async (r) => {
      await new Promise((res) => setTimeout(res, 2500))
      await r.continue()
    })
    await page.getByLabel('Project Title').fill(`Slow ${uid()}`)
    await page.getByLabel('Description').fill('Slow network')
    await page.getByLabel('Team Lead').fill('Lead')
    await page.getByLabel('Team Details').fill('Team')
    const submit = page.getByRole('button', { name: /Submit/ })
    await submit.click()
    await submit.click({ force: true }).catch(() => {})
    await expect(page.getByText('Proposal submitted successfully')).toBeVisible({ timeout: 20_000 })
    await expect.poll(() => db.countProposalsOfPi(pi.id)).toBe(1)
    await page.waitForTimeout(1500)
    expect(await db.countProposalsOfPi(pi.id)).toBe(1)
  })

  test('TC-NF-06 dashboard data request fails with 503: page still renders, no crash', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi/new-proposal')
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/api/pi/viewProposals', (r) => r.fulfill({ status: 503, body: 'Service Unavailable' }))
    await goto(page, '/pi')
    await expect(page.getByRole('heading', { name: 'PI Dashboard' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
    expect(errors, 'no uncaught exceptions').toHaveLength(0)
  })

  test('TC-NF-07 claim fails with 503: error shown, proposal stays unclaimed', async ({ openAs }) => {
    const [pi, coord] = await Promise.all([createUser('PI'), createUser('COORDINATOR')])
    const title = `Claim fail ${uid()}`
    const proposalId = await flow.submit(await as(pi), title)
    const page = await openAs(coord, '/coordinator')
    await page.route('**/api/coordinator/claimProposal', (r) => r.fulfill({ status: 503, body: 'Service Unavailable' }))
    await coordinatorTab(page, 'Unclaimed')
    await proposalCard(page, title).getByRole('button', { name: 'Claim Proposal' }).click()
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toBeVisible()
    await expect(proposalCard(page, title).getByRole('button', { name: 'Claim Proposal' })).toBeEnabled()
    expect(await db.coordinatorOf(proposalId)).toBeUndefined()
  })

  test('TC-NF-08 PEC goes offline while reviewing; the review is not lost and can be retried', async ({ openAs }) => {
    const [pi, coord, pec] = await Promise.all([createUser('PI'), createUser('COORDINATOR'), createUser('PEC')])
    const title = `Offline review ${uid()}`
    const proposalId = await flow.submit(await as(pi), title)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    await flow.assignPec(c, proposalId, [pec.id])

    const page = await openAs(pec, '/pec')
    const card = await expandCard(page, title)
    await card.getByPlaceholder('Add your review comments here...').fill('Offline comment')
    await page.context().setOffline(true)
    await card.getByRole('button', { name: 'Accept', exact: true }).click()
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toBeVisible()
    expect(await one('select 1 from proposal_reviews where proposal_id=$1', [proposalId])).toBeUndefined()

    await page.context().setOffline(false)
    await expect(card.getByPlaceholder('Add your review comments here...')).toHaveValue('Offline comment')
    await card.getByRole('button', { name: 'Accept', exact: true }).click()
    await expect.poll(() => db.currentStatus(proposalId)).toBe('PEC_REVIEW_COMPLETED')
  })

  test('TC-NF-09 session check unreachable on a protected page fails closed (to /login)', async ({ openAs }) => {
    const page = await openAs(await createUser('PI'), '/pi/new-proposal')
    await page.context().clearCookies()
    await page.route('**/auth/me', (r) => r.abort('timedout'))
    await page.goto('/pi')
    await expect(page).toHaveURL(/\/login/)
  })

  test('TC-NF-11 JS bundle not loaded yet: submitting login must not leak credentials into the URL', async ({ browser }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-03' })
    // Equivalent to a user clicking "Sign in" before the (slow / failed) client bundle hydrates the page.
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    const navigations: string[] = []
    page.on('request', (r) => {
      if (r.isNavigationRequest()) navigations.push(r.url())
    })
    await page.goto('/login')
    await page.getByLabel('Email').fill('someone@sehra.test')
    await page.getByLabel('Password').fill('Secret#Pass123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.waitForTimeout(2000) // let any form navigation happen
    const leaked = navigations.filter((u) => u.includes('Secret'))
    expect(leaked, 'password must never appear in a URL (address bar, history, server logs)').toEqual([])
    await ctx.close()
  })

  test('TC-NF-10 notification service down does not break the dashboard', async ({ openAs }) => {
    const pi = await createUser('PI')
    const title = `Notif down ${uid()}`
    await flow.submit(await as(pi), title)
    const page = await openAs(pi, '/pi/new-proposal')
    await page.route('**/api/notifications/**', (r) => r.abort('connectionrefused'))
    await goto(page, '/pi')
    await expect(page.getByText(title)).toBeVisible()
  })
})
