import { test, expect } from '@playwright/test'
import { as, createUser, flow, newClient, setAccess, uid, TINY_PDF } from '../../support/api'
import { db } from '../../support/db'
import { bug } from '../../support/fixtures'
import { mailsTo } from '../../support/mailpit'

/**
 * BYPASS TESTING · access control
 *
 * The UI hides actions a user may not take: route guards keep a PI out of /admin,
 * a PI only ever sees links to their own proposals, buttons appear only in the right
 * workflow state. These tests skip the UI and call the endpoints directly to check the
 * server enforces the same rules (unauthorized access, IDOR, workflow skipping).
 */
const ENDPOINTS: Record<string, { method: 'get' | 'post'; path: string }[]> = {
  PI: [
    { method: 'get', path: '/api/pi/viewProposals' },
    { method: 'post', path: '/api/pi/uploadProposal' },
  ],
  COORDINATOR: [
    { method: 'get', path: '/api/coordinator/getUnclaimedProposals' },
    { method: 'post', path: '/api/coordinator/claimProposal' },
  ],
  PEC: [
    { method: 'get', path: '/api/pec/viewAssignedProposals' },
    { method: 'post', path: '/api/pec/submitReview' },
  ],
  ADMIN: [
    { method: 'get', path: '/api/admin/getAllUsers' },
    { method: 'post', path: '/api/admin/setUserAccess' },
  ],
}

test.describe('Bypass · unauthenticated and cross-role access', () => {
  test('TC-AZ-01 every protected endpoint refuses requests without a session', async () => {
    const anon = await newClient()
    for (const eps of Object.values(ENDPOINTS))
      for (const ep of eps) {
        const res = await anon[ep.method](ep.path, ep.method === 'post' ? { data: {} } : undefined)
        expect([401, 403], `${ep.method.toUpperCase()} ${ep.path}`).toContain(res.status())
      }
  })

  for (const role of ['PI', 'COORDINATOR', 'PEC'] as const) {
    test(`TC-AZ-02 ${role} cannot call other roles' endpoints`, async () => {
      const client = await as(await createUser(role))
      for (const [owner, eps] of Object.entries(ENDPOINTS)) {
        if (owner === role) continue
        for (const ep of eps) {
          const res = await client[ep.method](ep.path, ep.method === 'post' ? { data: {} } : undefined)
          expect(res.status(), `${role} -> ${ep.path}`).toBe(403)
        }
      }
    })
  }

  test('TC-AZ-03 a disabled account cannot keep using an already-issued session', async () => {
    const pi = await createUser('PI')
    const client = await as(pi)
    expect((await client.get('/api/pi/viewProposals')).status()).toBe(200)
    await setAccess(pi.id, false)
    expect((await client.get('/api/pi/viewProposals')).status()).toBe(403)
  })

  test('TC-AZ-04 admin cannot disable another admin account', async () => {
    const admin = await (await import('../../support/api')).asAdmin()
    const seeded = await db.userByEmail('seed.admin@sehra.test')
    const res = await admin.post('/api/admin/setUserAccess', { data: { userId: seeded!.id, accessEnabled: false } })
    expect(res.status()).toBe(400)
    expect((await db.userByEmail('seed.admin@sehra.test'))?.access_enabled).toBe(true)
  })
})

test.describe('Bypass · object-level authorization (IDOR)', () => {
  test('TC-AZ-10 a PI cannot read another PI\'s proposal details', async () => {
    bug('BUG-04')
    const [owner, other] = await Promise.all([createUser('PI'), createUser('PI')])
    const proposalId = await flow.submit(await as(owner), `Confidential ${uid()}`, 'Sensitive patient cohort details')
    const res = await (await as(other)).get('/api/pi/getProposalDetails', { params: { proposalId } })
    expect([403, 404], 'other PI must not read it').toContain(res.status())
  })

  test('TC-AZ-11 a PI cannot read another PI\'s version history', async () => {
    bug('BUG-04')
    const [owner, other] = await Promise.all([createUser('PI'), createUser('PI')])
    const proposalId = await flow.submit(await as(owner), `History ${uid()}`)
    const res = await (await as(other)).get('/api/pi/viewVersionHistory', { params: { proposalId } })
    expect([403, 404]).toContain(res.status())
  })

  test('TC-AZ-12 a PI cannot resubmit (overwrite) another PI\'s proposal', async () => {
    bug('BUG-09')
    const [owner, other] = await Promise.all([createUser('PI'), createUser('PI')])
    const proposalId = await flow.submit(await as(owner), `Owned ${uid()}`)
    const res = await (await as(other)).post('/api/pi/resubmitProposal', {
      data: { proposalId, title: 'Hijacked', abstractText: 'Hijacked' },
    })
    expect([400, 403, 404]).toContain(res.status())
    const versions = await db.versions(proposalId)
    expect(versions).toHaveLength(1)
    expect(versions[0].title).not.toBe('Hijacked')
  })

  test('TC-AZ-13 a PI cannot upload a DTA for another PI\'s approved proposal', async () => {
    bug('BUG-13')
    const [owner, other, coord, pec] = await Promise.all([
      createUser('PI'), createUser('PI'), createUser('COORDINATOR'), createUser('PEC'),
    ])
    const proposalId = await flow.submit(await as(owner), `DTA owner ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    await flow.assignPec(c, proposalId, [pec.id])
    await flow.pecReview(await as(pec), proposalId, 1)
    await flow.decide(c, proposalId, 'acceptProposal')

    const res = await (await as(other)).post('/api/pi/dta/upload', {
      multipart: { proposalId, file: { name: 'dta.pdf', mimeType: 'application/pdf', buffer: TINY_PDF } },
    })
    expect([400, 403, 404]).toContain(res.status())
    expect(await db.currentStatus(proposalId)).toBe('COORDINATOR_APPROVED')
  })

  test('TC-AZ-14 a coordinator cannot decide on a proposal claimed by another coordinator', async () => {
    const [pi, c1, c2] = await Promise.all([createUser('PI'), createUser('COORDINATOR'), createUser('COORDINATOR')])
    const proposalId = await flow.submit(await as(pi), `Claimed ${uid()}`)
    await flow.claim(await as(c1), proposalId)
    const other = await as(c2)
    expect((await other.post('/api/coordinator/claimProposal', { data: { proposalId } })).status()).toBe(409)
    const res = await other.post('/api/coordinator/requestRevision', { data: { proposalId, remarks: 'not mine' } })
    expect([403, 409]).toContain(res.status())
    expect(await db.currentStatus(proposalId)).toBe('UNDER_COORDINATOR_REVIEW')
  })

  test('TC-AZ-15 a PEC member who is not assigned cannot submit a review', async () => {
    bug('BUG-08')
    const [pi, coord, assigned, outsider] = await Promise.all([
      createUser('PI'), createUser('COORDINATOR'), createUser('PEC'), createUser('PEC'),
    ])
    const proposalId = await flow.submit(await as(pi), `PEC scope ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    await flow.assignPec(c, proposalId, [assigned.id])

    const res = await (await as(outsider)).post('/api/pec/submitReview', {
      data: { proposalId, version: 1, decision: 'REJECT', remarks: 'I was never assigned' },
    })
    expect([403, 404]).toContain(res.status())
    expect(await db.currentStatus(proposalId)).toBe('UNDER_PEC_REVIEW')
  })

  test('TC-AZ-16 users cannot read someone else\'s notifications', async () => {
    const [a, b] = await Promise.all([createUser('PI'), createUser('PI')])
    const res = await (await as(a)).get(`/api/notifications/user/${b.id}`)
    expect(res.status()).toBe(403)
  })

  test('TC-AZ-17 a normal user cannot make the platform send arbitrary emails', async () => {
    const pi = await as(await createUser('PI'))
    const target = `victim.${uid()}@external.test`
    const res = await pi.post('/api/notifications', {
      data: { email: target, title: 'Reset your password', message: 'Click http://evil.test', emailRequired: true, inAppRequired: false },
    })
    expect([401, 403], 'internal endpoint must require the internal API key').toContain(res.status())
    await new Promise((r) => setTimeout(r, 3000))
    expect(await mailsTo(target)).toHaveLength(0)
  })
})

test.describe('Bypass · skipping workflow steps', () => {
  test('TC-AZ-20 coordinator cannot approve/reject before PEC review', async () => {
    const [pi, coord] = await Promise.all([createUser('PI'), createUser('COORDINATOR')])
    const proposalId = await flow.submit(await as(pi), `Skip ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    for (const action of ['acceptProposal', 'rejectProposal']) {
      const res = await c.post(`/api/coordinator/${action}`, { data: { proposalId } })
      expect(res.status(), action).toBe(409)
    }
    expect(await db.currentStatus(proposalId)).toBe('UNDER_COORDINATOR_REVIEW')
  })

  test('TC-AZ-21 coordinator cannot decide while PEC review is still open', async () => {
    const [pi, coord, pec] = await Promise.all([createUser('PI'), createUser('COORDINATOR'), createUser('PEC')])
    const proposalId = await flow.submit(await as(pi), `Locked ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    await flow.assignPec(c, proposalId, [pec.id])
    const res = await c.post('/api/coordinator/acceptProposal', { data: { proposalId } })
    expect(res.status()).toBe(409)
    expect(await db.currentStatus(proposalId)).toBe('UNDER_PEC_REVIEW')
  })

  test('TC-AZ-22 PI cannot upload a DTA before the proposal is approved', async () => {
    const pi = await createUser('PI')
    const api = await as(pi)
    const proposalId = await flow.submit(api, `Early DTA ${uid()}`)
    const res = await api.post('/api/pi/dta/upload', {
      multipart: { proposalId, file: { name: 'dta.pdf', mimeType: 'application/pdf', buffer: TINY_PDF } },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
    expect(await db.currentStatus(proposalId)).toBe('SUBMITTED')
  })

  test('TC-AZ-23 coordinator cannot grant data access before the DTA is signed', async () => {
    const [pi, coord] = await Promise.all([createUser('PI'), createUser('COORDINATOR')])
    const proposalId = await flow.submit(await as(pi), `No DTA ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    const res = await c.post('/api/coordinator/recordDtaDecision', { data: { proposalId, decision: 'APPROVE' } })
    expect(res.status()).toBe(409)
    expect(await db.currentStatus(proposalId)).toBe('UNDER_COORDINATOR_REVIEW')
  })

  test('TC-AZ-24 PI cannot resubmit while the proposal is under active review', async () => {
    const [pi, coord] = await Promise.all([createUser('PI'), createUser('COORDINATOR')])
    const api = await as(pi)
    const proposalId = await flow.submit(api, `Busy ${uid()}`)
    await flow.claim(await as(coord), proposalId)
    const res = await api.post('/api/pi/resubmitProposal', { data: { proposalId, title: 'x2', abstractText: 'y' } })
    expect(res.status()).toBe(400)
    expect(await db.versions(proposalId)).toHaveLength(1)
  })

  test('TC-AZ-25 a PEC member cannot review the same version twice', async () => {
    const [pi, coord, pec] = await Promise.all([createUser('PI'), createUser('COORDINATOR'), createUser('PEC')])
    const proposalId = await flow.submit(await as(pi), `Twice ${uid()}`)
    const c = await as(coord)
    await flow.claim(c, proposalId)
    await flow.assignPec(c, proposalId, [pec.id, (await createUser('PEC')).id])
    const p = await as(pec)
    await flow.pecReview(p, proposalId, 1)
    const res = await p.post('/api/pec/submitReview', {
      data: { proposalId, version: 1, decision: 'REJECT', remarks: 'changed my mind' },
    })
    expect(res.status()).toBe(409)
  })
})
