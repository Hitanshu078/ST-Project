/**
 * Captures the screenshots used in the PDF report (report/figures/).
 * Resets the DB (like the test suite), seeds readable demo data, then photographs each role's view.
 * Usage (stack running):  npx tsx scripts/screenshots.ts
 */
import { chromium, type Page } from '@playwright/test'
import path from 'node:path'
import globalSetup from '../global-setup'
import { as, createUser, flow, TINY_PDF } from '../support/api'
import { closeDb, db } from '../support/db'
import { BASE_URL, MAILPIT_URL, SEED_ADMIN } from '../support/env'

const FIG = path.resolve(__dirname, '../../report/figures')

async function settle(page: Page) {
  await page.waitForFunction(() => (window as any).__TSR_ROUTER__ !== undefined && (window as any).$_TSR === undefined)
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(600)
}

;(async () => {
  await globalSetup()

  const pi = await createUser('PI', { name: 'Dr Ananya Rao' })
  const pi2 = await createUser('PI', { name: 'Dr Vikram Iyer' })
  const coord = await createUser('COORDINATOR', { name: 'Meera Nair' })
  const pec = await createUser('PEC', { name: 'Dr Karan Mehta', expertiseArea: 'Neurology' })
  const pec2 = await createUser('PEC', { name: 'Dr Sara Thomas', expertiseArea: 'Biostatistics' })
  await createUser('PI', { name: 'Rahul Verma', enabled: false })
  await createUser('COORDINATOR', { name: 'Priya Desai', enabled: false })

  const piApi = await as(pi), coordApi = await as(coord), pecApi = await as(pec), pec2Api = await as(pec2)
  // A: full approval path up to "Sign DTA"
  const a = await flow.submit(piApi, 'Longitudinal EEG Biomarkers in Early Alzheimer’s', 'Retrospective analysis of 1,200 anonymised EEG recordings.')
  await flow.claim(coordApi, a); await flow.assignPec(coordApi, a, [pec.id, pec2.id])
  await flow.pecReview(pecApi, a, 1); await flow.pecReview(pec2Api, a, 1); await flow.decide(coordApi, a, 'acceptProposal', 'Approved by committee')
  // B: under PEC review
  const b = await flow.submit(piApi, 'Sleep Quality and Post-Stroke Recovery', 'Cohort study across three hospitals.')
  await flow.claim(coordApi, b); await flow.assignPec(coordApi, b, [pec.id])
  // C: claimed, needs coordinator decision
  const c = await flow.submit(await as(pi2), 'Genomic Markers of Paediatric Epilepsy', 'Case-control study on de-identified genomic data.')
  await flow.claim(coordApi, c)
  // D: unclaimed
  await flow.submit(await as(pi2), 'Air Quality and Asthma Admissions', 'Time-series analysis of admissions data.')
  // E: data access granted
  const e = await flow.submit(piApi, 'Diabetes Medication Adherence Study', 'Pharmacy refill records, 2019-2024.')
  await flow.claim(coordApi, e); await flow.assignPec(coordApi, e, [pec2.id]); await flow.pecReview(pec2Api, e, 1)
  await flow.decide(coordApi, e, 'acceptProposal')
  await piApi.post('/api/pi/dta/upload', { multipart: { proposalId: e, file: { name: 'dta.pdf', mimeType: 'application/pdf', buffer: TINY_PDF } } })
  await coordApi.post('/api/coordinator/recordDtaDecision', { data: { proposalId: e, decision: 'APPROVE', remarks: 'Access granted' } })
  console.log('demo data ready; statuses:', await db.currentStatus(a), await db.currentStatus(b), await db.currentStatus(e))

  const browser = await chromium.launch()
  const shoot = async (user: { email: string; password: string } | null, url: string, file: string, prep?: (p: Page) => Promise<void>) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })
    const page = await ctx.newPage()
    if (user) {
      const r = await page.request.post(`${BASE_URL}/auth/login`, { data: user })
      if (!r.ok()) throw new Error('login failed for screenshot')
    }
    await page.goto(url.startsWith('http') || url.startsWith('file') ? url : `${BASE_URL}${url}`)
    if (!url.startsWith('file') && url.startsWith('/')) await settle(page)
    else await page.waitForTimeout(1500)
    if (prep) await prep(page)
    await page.screenshot({ path: path.join(FIG, file) })
    await ctx.close()
    console.log('saved', file)
  }

  await shoot(null, '/login', 'login.png')
  await shoot(pi, '/pi', 'pi-dashboard.png')
  await shoot(coord, '/coordinator', 'coordinator-dashboard.png', async (p) => {
    await p.getByRole('tab', { name: /^Needs Review/ }).click()
    await p.getByText('Genomic Markers of Paediatric Epilepsy', { exact: true }).click()
    await p.waitForTimeout(800)
  })
  await shoot(pec, '/pec', 'pec-review.png', async (p) => {
    await p.getByText('Sleep Quality and Post-Stroke Recovery', { exact: true }).click()
    await p.getByPlaceholder('Add your review comments here...').fill('Sampling plan is sound; please confirm consent waiver.')
    await p.waitForTimeout(500)
  })
  await shoot({ email: SEED_ADMIN.email, password: SEED_ADMIN.password }, '/admin', 'admin-dashboard.png')
  await shoot(null, MAILPIT_URL, 'mailpit.png')

  // Evidence for BUG-01: anonymous signup as Admin lands on the admin dashboard.
  await shoot(null, '/signup', 'bug01-admin-signup.png', async (p) => {
    await p.getByLabel('Name').fill('Anonymous Visitor')
    await p.getByLabel('Email').fill('anyone@example.test')
    await p.getByLabel('Password').fill('Visitor#Pass123')
    await p.getByLabel('Role').selectOption('Admin')
    await p.waitForTimeout(300)
  })
  // ...and submitting it really yields an admin session (asserted here, pictured by admin-dashboard.png).
  {
    const ctx = await browser.newContext(); const p = await ctx.newPage()
    await p.goto(`${BASE_URL}/signup`); await settle(p)
    await p.getByLabel('Name').fill('Anonymous Visitor'); await p.getByLabel('Email').fill('anyone2@example.test')
    await p.getByLabel('Password').fill('Visitor#Pass123'); await p.getByLabel('Role').selectOption('Admin')
    await p.getByRole('button', { name: 'Sign up' }).click(); await p.waitForURL(/\/admin/)
    console.log('BUG-01 reproduced: anonymous signup landed on', p.url()); await ctx.close()
  }

  await browser.close()
  await closeDb()
})()
