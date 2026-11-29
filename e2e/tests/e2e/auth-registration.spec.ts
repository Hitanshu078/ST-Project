import { test, expect, uiLogin, goto } from '../../support/fixtures'
import { asAdmin, createUser, uid } from '../../support/api'
import { db, one } from '../../support/db'
import { SEED_ADMIN, STRONG_PASSWORD } from '../../support/env'
import { expectMail } from '../../support/mailpit'

/**
 * E2E: user registration -> admin verification -> authentication -> logout.
 * Every step is driven through the browser UI and checked against the database.
 */
test.describe('E2E · registration, verification and login', () => {
  test('TC-E2E-01 PI signs up; account is stored as pending in the DB', async ({ page }) => {
    const email = `new.pi.${uid()}@sehra.test`
    await goto(page, '/signup')
    await page.getByLabel('Name').fill('Priya Investigator')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByLabel('Role').selectOption('PI')
    await page.getByRole('button', { name: 'Sign up' }).click()

    await expect(page).toHaveURL(/\/pending-verification/)
    await expect(page.getByText('Account Access Restricted')).toBeVisible()

    const user = await db.userByEmail(email)
    expect(user).toMatchObject({ role: 'PI', access_enabled: false })
    const profile = await one('select name from pi where id = $1', [user!.id])
    expect(profile?.name).toBe('Priya Investigator')
  })

  test('TC-E2E-02 PEC signs up with expertise area; profile row stores it', async ({ page }) => {
    const email = `new.pec.${uid()}@sehra.test`
    await goto(page, '/signup')
    await page.getByLabel('Name').fill('Dr Reviewer')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(STRONG_PASSWORD)
    await page.getByLabel('Role').selectOption('PEC')
    await page.getByLabel('Expertise Area').fill('Neurology')
    await page.getByRole('button', { name: 'Sign up' }).click()

    await expect(page).toHaveURL(/\/pending-verification/)
    const user = await db.userByEmail(email)
    expect(user).toMatchObject({ role: 'PEC', access_enabled: false })
    const profile = await one('select expertise_area from pec_members where id = $1', [user!.id])
    expect(profile?.expertise_area).toBe('Neurology')
  })

  test('TC-E2E-03 an unverified user who logs in is held on the pending page', async ({ page }) => {
    const pi = await createUser('PI', { enabled: false })
    await uiLogin(page, pi.email, pi.password)
    await expect(page).toHaveURL(/\/pending-verification/)
    await goto(page, '/pi')
    await expect(page).not.toHaveURL(/\/pi$/)
  })

  test('TC-E2E-04 admin enables a pending account from the dashboard; DB and email updated', async ({ page }) => {
    const pi = await createUser('PI', { enabled: false })

    await uiLogin(page, SEED_ADMIN.email, SEED_ADMIN.password)
    await expect(page).toHaveURL(/\/admin/)
    await page.getByPlaceholder(/Search by name, email/).fill(pi.email)
    await page.getByRole('button', { name: 'Enable Access' }).click()
    await expect(page.getByText('User access enabled successfully')).toBeVisible()

    expect((await db.userByEmail(pi.email))?.access_enabled).toBe(true)
    await expectMail(pi.email, 'Account Access Status Updated')
  })

  test('TC-E2E-05 verified PI logs in, session survives reload, logout ends it', async ({ page }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-17' }) // Firefox only
    const pi = await createUser('PI')
    await uiLogin(page, pi.email, pi.password)
    await expect(page).toHaveURL(/\/pi$/)
    await expect(page.getByRole('heading', { name: 'PI Dashboard' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: 'PI Dashboard' })).toBeVisible()
    const cookies = await page.context().cookies()
    const jwt = cookies.find((c) => c.name === 'jwt_token')
    expect(jwt?.httpOnly).toBe(true)

    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(/\/login/)
    await expect
      .poll(async () => (await page.context().cookies()).find((c) => c.name === 'jwt_token' && c.value))
      .toBeUndefined()

    await goto(page, '/pi')
    await expect(page).toHaveURL(/\/login/)
  })

  test('TC-E2E-06 admin disables an account; that user can no longer reach the dashboard', async ({ page, openAs }) => {
    const pi = await createUser('PI')
    const admin = await openAs({ id: '', name: SEED_ADMIN.name, email: SEED_ADMIN.email, password: SEED_ADMIN.password, role: 'ADMIN' }, '/admin')
    await admin.getByPlaceholder(/Search by name, email/).fill(pi.email)
    await admin.getByRole('button', { name: 'Disable Access' }).click()
    await expect(admin.getByText(/access disabled/i).first()).toBeVisible()
    expect((await db.userByEmail(pi.email))?.access_enabled).toBe(false)

    await uiLogin(page, pi.email, pi.password)
    await expect(page).toHaveURL(/\/pending-verification/)
  })

  test('TC-E2E-07 role-based landing: each role is routed to its own dashboard', async ({ page }) => {
    await asAdmin()
    const cases = [
      { user: await createUser('COORDINATOR'), path: /\/coordinator$/ },
      { user: await createUser('PEC'), path: /\/pec$/ },
    ]
    for (const c of cases) {
      await page.context().clearCookies()
      await page.goto('about:blank') // leave the dashboard before its guard redirects
      await uiLogin(page, c.user.email, c.user.password)
      await expect(page).toHaveURL(c.path)
    }
  })
})
