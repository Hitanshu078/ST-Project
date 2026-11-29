import { test, expect, goto, uiLogin, waitForHydration } from '../../support/fixtures'
import { as, createUser, flow, uid } from '../../support/api'
import { db } from '../../support/db'
import { tamperPayload } from '../../support/jwt'

/**
 * UI · unauthorized access and client-held session data.
 * Route guards, role routing, and what the browser does when the session cookie is
 * missing, edited or removed mid-session.
 */
const DASHBOARDS = ['/pi', '/coordinator', '/pec', '/admin']

test.describe('UI · route guards', () => {
  for (const path of DASHBOARDS) {
    test(`TC-UA-01 anonymous visit to ${path} redirects to /login`, async ({ page }) => {
      await goto(page, path)
      await expect(page).toHaveURL(/\/login/)
    })
  }

  test('TC-UA-02 PI is sent to /unauthorized for other roles\' areas', async ({ openAs }) => {
    const page = await openAs(await createUser('PI'), '/pi')
    for (const path of ['/admin', '/coordinator', '/pec']) {
      await goto(page, path)
      await expect(page, path).toHaveURL(/\/unauthorized/)
    }
  })

  test('TC-UA-03 Coordinator and PEC cannot open the PI area or admin', async ({ openAs }) => {
    for (const role of ['COORDINATOR', 'PEC'] as const) {
      const page = await openAs(await createUser(role), '/')
      for (const path of ['/pi', '/admin']) {
        await goto(page, path)
        await expect(page, `${role} ${path}`).toHaveURL(/\/unauthorized/)
      }
    }
  })

  test('TC-UA-04 a logged-in user opening /login is sent to their dashboard', async ({ openAs }) => {
    const page = await openAs(await createUser('COORDINATOR'), '/login')
    await expect(page).toHaveURL(/\/coordinator$/)
  })

  test('TC-UA-05 a PI cannot open another PI\'s proposal by editing the URL', async ({ openAs }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-04' })
    const [owner, other] = await Promise.all([createUser('PI'), createUser('PI')])
    const secret = `Secret protocol ${uid()}`
    const proposalId = await flow.submit(await as(owner), secret, 'Confidential abstract')
    const page = await openAs(other, `/pi/${proposalId}`)
    await expect(page.getByText(secret)).toHaveCount(0)
  })
})

test.describe('UI · session cookie manipulation (session-data based)', () => {
  test('TC-UA-10 editing the role inside the cookie does not unlock /admin', async ({ openAs }) => {
    const page = await openAs(await createUser('PI'), '/pi')
    const ctx = page.context()
    const cookie = (await ctx.cookies()).find((c) => c.name === 'jwt_token')!
    await ctx.addCookies([{ ...cookie, value: tamperPayload(cookie.value, { role: 'ADMIN' }) }])

    const adminCalls: number[] = []
    page.on('response', (r) => {
      if (r.url().includes('/api/admin/')) adminCalls.push(r.status())
    })
    await goto(page, '/admin')
    await expect(page).not.toHaveURL(/\/admin$/)
    expect(adminCalls.filter((s) => s === 200)).toHaveLength(0)
  })

  test('TC-UA-11 replacing the cookie with garbage logs the user out', async ({ openAs }) => {
    const page = await openAs(await createUser('PI'), '/pi')
    const ctx = page.context()
    const cookie = (await ctx.cookies()).find((c) => c.name === 'jwt_token')!
    await ctx.addCookies([{ ...cookie, value: 'not.a.jwt' }])
    await goto(page, '/pi')
    await expect(page).toHaveURL(/\/login/)
  })

  test('TC-UA-12 session cookie removed mid-session: submitting a proposal fails safely', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi/new-proposal')
    await page.context().clearCookies()
    await page.getByLabel('Project Title').fill(`Expired ${uid()}`)
    await page.getByLabel('Description').fill('x x')
    await page.getByLabel('Team Lead').fill('Lead')
    await page.getByLabel('Team Details').fill('Team')
    await page.getByRole('button', { name: 'Submit Proposal' }).click()
    await expect(page.getByText('Proposal submitted successfully')).toHaveCount(0)
    expect(await db.countProposalsOfPi(pi.id)).toBe(0)
  })

  test('TC-UA-13 after logout, Back does not reveal dashboard data', async ({ page }) => {
    const pi = await createUser('PI')
    const title = `Private ${uid()}`
    await flow.submit(await as(pi), title)
    await uiLogin(page, pi.email, pi.password)
    await expect(page.getByText(title)).toBeVisible()
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(/\/login/)
    await page.goBack().catch(() => {}) // may be aborted by the guard's own redirect
    await page.waitForLoadState()
    await expect(page.getByText(title)).toHaveCount(0)
  })

  test('TC-UA-14 a disabled account is locked out on its next page load', async ({ openAs }) => {
    const pi = await createUser('PI')
    const page = await openAs(pi, '/pi')
    await (await import('../../support/api')).setAccess(pi.id, false)
    await goto(page, '/pi')
    await expect(page).toHaveURL(/\/(pending-verification|login)/)
  })
})
