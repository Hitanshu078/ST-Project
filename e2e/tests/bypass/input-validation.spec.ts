import { test, expect } from '@playwright/test'
import { as, createUser, newClient, signupRaw, uid } from '../../support/api'
import { db } from '../../support/db'
import { STRONG_PASSWORD } from '../../support/env'
import { bug } from '../../support/fixtures'

/**
 * BYPASS TESTING · input validation
 *
 * The React forms validate input with zod (frontend/src/components/signup/schema.ts,
 * routes/login/-useLogin.ts, routes/pi/-useNewProposal.ts). An attacker does not have to
 * use those forms: they can send the same HTTP requests directly. Each test below sends a
 * request the UI would never let through and checks that the SERVER enforces the rule too.
 *
 * Expected results come from the client-side rules (the specification the UI promises),
 * plus the general rule that bad input must give 4xx, never 5xx.
 */
const signup = async (body: Record<string, unknown>) => {
  const client = await newClient()
  const res = await signupRaw(client, body)
  const status = res.status()
  const text = await res.text()
  await client.dispose()
  return { status, text }
}
const base = () => ({ name: 'Valid Name', email: `bp.${uid()}@sehra.test`, password: STRONG_PASSWORD, role: 'PI' })

test.describe('Bypass · signup validation', () => {
  test('TC-BP-01 weak password without upper/digit/special is rejected by the server', async () => {
    bug('BUG-05')
    const body = { ...base(), password: 'password' } // UI: needs upper, lower, digit, special
    const { status } = await signup(body)
    expect(status, 'server must enforce the password policy the UI advertises').toBe(400)
    expect(await db.userByEmail(body.email)).toBeUndefined()
  })

  test('TC-BP-02 password shorter than 8 characters is rejected', async () => {
    const { status } = await signup({ ...base(), password: 'Ab1#xyz' })
    expect(status).toBe(400)
  })

  test('TC-BP-03 name shorter than 2 characters is rejected', async () => {
    const { status } = await signup({ ...base(), name: 'A' })
    expect(status).toBe(400)
  })

  test('TC-BP-04 blank / whitespace-only name is rejected', async () => {
    const { status } = await signup({ ...base(), name: '   ' })
    expect(status).toBe(400)
  })

  test('TC-BP-05 malformed email is rejected', async () => {
    const { status } = await signup({ ...base(), email: 'not-an-email' })
    expect(status).toBe(400)
  })

  test('TC-BP-06 email without a domain dot (user@localhost) is rejected like the UI does', async () => {
    bug('BUG-06')
    const email = `bp${uid()}@localhost`
    const { status } = await signup({ ...base(), email })
    expect(status).toBe(400)
  })

  test('TC-BP-07 missing role is rejected', async () => {
    const { role, ...body } = base()
    const { status } = await signup(body)
    expect(status).toBe(400)
  })

  test('TC-BP-08 unknown role value is rejected with 4xx (not 5xx)', async () => {
    const { status } = await signup({ ...base(), role: 'SUPERUSER' })
    expect(status).toBeGreaterThanOrEqual(400)
    expect(status).toBeLessThan(500)
  })

  test('TC-BP-09 PEC signup without expertise area is rejected and leaves no partial user', async () => {
    const body = { ...base(), role: 'PEC' }
    const { status } = await signup(body)
    expect(status).toBeGreaterThanOrEqual(400)
    expect(status).toBeLessThan(500)
    expect(await db.userByEmail(body.email), 'no orphan user row').toBeUndefined()
  })

  test('TC-BP-10 self-registration as ADMIN must not yield an active admin session', async () => {
    bug('BUG-01')
    const body = { ...base(), role: 'ADMIN' }
    const client = await newClient()
    const res = await signupRaw(client, body)
    const me = await client.get('/auth/me')
    const adminApi = await client.get('/api/admin/getAllUsers')
    await client.dispose()

    expect(res.status()).toBeLessThan(500)
    expect((await db.userByEmail(body.email))?.access_enabled ?? false, 'new admin must not be auto-enabled').toBe(false)
    expect(me.status(), 'no session should be issued').not.toBe(200)
    expect(adminApi.status(), 'admin API must stay closed').not.toBe(200)
  })

  test('TC-BP-11 duplicate email with different letter case is rejected', async () => {
    const body = base()
    expect((await signup(body)).status).toBe(201)
    const { status } = await signup({ ...body, email: body.email.toUpperCase() })
    expect(status).toBeGreaterThanOrEqual(400)
    expect(status).toBeLessThan(500)
  })

  test('TC-BP-12 SQL-injection style input is treated as data', async () => {
    const { status } = await signup({ ...base(), email: "x' OR '1'='1@sehra.test" })
    expect(status).toBe(400)
    const login = await (await newClient()).post('/auth/login', {
      data: { email: "' OR '1'='1", password: "' OR '1'='1" },
    })
    expect(login.status()).toBeGreaterThanOrEqual(400)
    expect(login.status()).toBeLessThan(500)
  })

  test('TC-BP-13 malformed JSON body gives 400, not 500', async () => {
    const client = await newClient()
    const res = await client.post('/auth/signup', {
      data: '{"name": "x", "email": ',
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status()).toBe(400)
  })
})

test.describe('Bypass · proposal validation', () => {
  test('TC-BP-20 blank title or abstract is rejected', async () => {
    const pi = await as(await createUser('PI'))
    for (const data of [
      { title: '', abstractText: 'x' },
      { title: '   ', abstractText: 'x' },
      { title: 'Valid', abstractText: '' },
      {},
    ]) {
      const res = await pi.post('/api/pi/uploadProposal', { data })
      expect(res.status(), JSON.stringify(data)).toBe(400)
    }
  })

  test('TC-BP-21 one-character title (UI requires 2) is rejected by the server', async () => {
    bug('BUG-07')
    const pi = await as(await createUser('PI'))
    const res = await pi.post('/api/pi/uploadProposal', { data: { title: 'X', abstractText: 'Valid abstract' } })
    expect(res.status()).toBe(400)
  })

  test('TC-BP-22 very large title (100 KB) is handled without a server error', async () => {
    const pi = await as(await createUser('PI'))
    const res = await pi.post('/api/pi/uploadProposal', {
      data: { title: 'T'.repeat(100_000), abstractText: 'big' },
    })
    expect(res.status()).toBeLessThan(500)
  })

  test('TC-BP-23 extra hidden fields cannot set owner or status (mass assignment)', async () => {
    const victim = await createUser('PI')
    const attacker = await createUser('PI')
    const title = `Mass assign ${uid()}`
    const res = await (await as(attacker)).post('/api/pi/uploadProposal', {
      data: { title, abstractText: 'x', piId: victim.id, userId: victim.id, status: 'DATA_ACCESS_GRANTED', currentVersion: 99 },
    })
    expect(res.status()).toBe(201)
    const row = await db.proposalByTitle(title)
    expect(row?.pi_id).toBe(attacker.id)
    expect(row?.current_version).toBe(1)
    expect(await db.currentStatus(row!.proposal_id)).toBe('SUBMITTED')
  })

  test('TC-BP-24 non-JSON content type is rejected with 4xx', async () => {
    bug('BUG-14')
    const pi = await as(await createUser('PI'))
    const res = await pi.post('/api/pi/uploadProposal', { form: { title: 'Form', abstractText: 'x' } })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })

  test('TC-BP-25 PEC review with an invalid decision value is rejected with 4xx', async () => {
    const pec = await as(await createUser('PEC'))
    const res = await pec.post('/api/pec/submitReview', {
      data: { proposalId: crypto.randomUUID(), version: 1, decision: 'MAYBE', remarks: 'x' },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })

  test('TC-BP-26 claiming a non-existent / malformed proposal id gives 4xx', async () => {
    const coord = await as(await createUser('COORDINATOR'))
    for (const proposalId of [crypto.randomUUID(), 'not-a-uuid']) {
      const res = await coord.post('/api/coordinator/claimProposal', { data: { proposalId } })
      expect(res.status(), proposalId).toBeGreaterThanOrEqual(400)
      expect(res.status(), proposalId).toBeLessThan(500)
    }
  })

  test('TC-BP-27 DTA upload rejects a non-PDF file', async () => {
    const pi = await createUser('PI')
    const piApi = await as(pi)
    const title = `DTA type ${uid()}`
    await piApi.post('/api/pi/uploadProposal', { data: { title, abstractText: 'x' } })
    const { proposal_id } = (await db.proposalByTitle(title))!
    const res = await piApi.post('/api/pi/dta/upload', {
      multipart: {
        proposalId: proposal_id,
        file: { name: 'malware.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('MZ\x90\x00') },
      },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })
})
