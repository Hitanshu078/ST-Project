import { chromium, request } from '@playwright/test'
import { BASE_URL, MAILPIT_URL, SEED_ADMIN } from './support/env'
import { closeDb, query } from './support/db'

/**
 * Runs once before the whole suite:
 *  1. waits until the dockerised stack answers,
 *  2. wipes all application data (fresh, repeatable state),
 *  3. seeds one ADMIN directly in the DB (there is no legitimate UI path to create the
 *     first admin; see BUG-01 for the illegitimate one),
 *  4. empties the fake SMTP inbox.
 */
export default async function globalSetup() {
  const ctx = await request.newContext()
  const deadline = Date.now() + 180_000
  for (;;) {
    try {
      const [fe, auth] = await Promise.all([
        ctx.get(`${BASE_URL}/login`, { timeout: 30_000 }),
        ctx.get(`${BASE_URL}/auth/me`, { timeout: 10_000 }),
      ])
      if (fe.ok() && auth.status() === 401) break
    } catch {
      /* not up yet */
    }
    if (Date.now() > deadline) throw new Error(`SEHRA stack not reachable at ${BASE_URL}. Run: docker compose up -d --build`)
    await new Promise((r) => setTimeout(r, 2_000))
  }

  await query(`
    TRUNCATE proposal_audit_logs, proposal_reviews, proposal_pec_assignments,
             proposal_coordinator_assignments, proposal_dta, proposal_versions, proposals,
             notifications, pi, coordinators, pec_members, admins, users
    RESTART IDENTITY CASCADE`)

  const [{ id }] = await query<{ id: string }>(
    `insert into users (email, password_hash, role, access_enabled)
     values ($1, crypt($2, gen_salt('bf', 12)), 'ADMIN', true) returning id`,
    [SEED_ADMIN.email, SEED_ADMIN.password],
  )
  await query('insert into admins (id, user_id, name) values ($1, $1, $2)', [id, SEED_ADMIN.name])
  await closeDb()

  await ctx.delete(`${MAILPIT_URL}/api/v1/messages`)
  await ctx.dispose()

  await warmUpFrontend()
}

/**
 * The Vite dev server discovers and pre-bundles dependencies lazily, and the first time a
 * new one is found it force-reloads every open page ("optimized dependencies changed.
 * reloading"). Load the main pages once before the tests so that happens here.
 */
async function warmUpFrontend() {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const settle = async (path: string) => {
    await page.goto(`${BASE_URL}${path}`)
    await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {})
  }
  for (const path of ['/', '/login', '/signup', '/pending-verification', '/unauthorized']) await settle(path)
  await page.getByLabel('Email').waitFor().catch(() => {})
  await settle('/login')
  await page.getByLabel('Email').fill(SEED_ADMIN.email)
  await page.getByLabel('Password').fill(SEED_ADMIN.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/admin/, { timeout: 30_000 }).catch(() => {})
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {})
  await browser.close()
}
