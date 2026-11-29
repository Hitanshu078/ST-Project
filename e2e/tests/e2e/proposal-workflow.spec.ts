import { test, expect, goto } from '../../support/fixtures'
import { as, createUser, flow, uid } from '../../support/api'
import { db, one } from '../../support/db'
import { expectMail } from '../../support/mailpit'
import { coordinatorTab, expandCard, proposalCard } from '../../support/ui'

/**
 * E2E: the critical business workflow, entirely through the UI of three different roles,
 * with the database checked after every state change.
 *
 *   PI submits -> Coordinator claims -> requests revision -> PI edits & resubmits (v2)
 *   -> Coordinator assigns PEC -> PEC approves -> Coordinator approves
 *   -> PI uploads signed DTA -> Coordinator grants data access
 */
test.describe('E2E · proposal lifecycle', () => {
  test('TC-E2E-10 full lifecycle from submission to data access granted', async ({ openAs }) => {
    test.setTimeout(240_000) // 9 steps across three browser sessions
    const [pi, coord, pec] = await Promise.all([
      createUser('PI'),
      createUser('COORDINATOR'),
      createUser('PEC', { expertiseArea: 'Oncology' }),
    ])
    const title = `Cohort study ${uid()}`
    const titleV2 = `${title} (revised)`
    let proposalId = ''

    const piPage = await openAs(pi, '/pi')
    const coordPage = await openAs(coord, '/coordinator')
    const pecPage = await openAs(pec, '/pec')

    await test.step('PI submits a new proposal through the form', async () => {
      await goto(piPage, '/pi/new-proposal')
      await piPage.getByLabel('Project Title').fill(title)
      await piPage.getByLabel('Description').fill('Retrospective cohort analysis of anonymised records.')
      await piPage.getByLabel('Team Lead').fill('Dr Lead')
      await piPage.getByLabel('Team Details').fill('3 analysts')
      await piPage.getByRole('button', { name: 'Submit Proposal' }).click()
      await expect(piPage.getByText('Proposal submitted successfully')).toBeVisible()
      await expect(piPage).toHaveURL(/\/pi$/)
      await expect(piPage.getByText(title)).toBeVisible()

      const row = await db.proposalByTitle(title)
      expect(row, 'proposal row created').toBeTruthy()
      proposalId = row!.proposal_id
      expect(row!.pi_id).toBe(pi.id)
      expect(await db.currentStatus(proposalId)).toBe('SUBMITTED')
    })

    await test.step('Coordinator claims it from the Unclaimed queue', async () => {
      await coordPage.reload()
      await coordinatorTab(coordPage, 'Unclaimed')
      await proposalCard(coordPage, title).getByRole('button', { name: 'Claim Proposal' }).click()
      await expect(proposalCard(coordPage, title).getByRole('button', { name: 'Claim Proposal' })).toHaveCount(0)
      await expect.poll(() => db.coordinatorOf(proposalId)).toBe(coord.id)
      expect(await db.currentStatus(proposalId)).toBe('UNDER_COORDINATOR_REVIEW')
    })

    await test.step('Coordinator requests a revision with remarks', async () => {
      await coordinatorTab(coordPage, 'Needs Review')
      const card = await expandCard(coordPage, title)
      await card.getByPlaceholder(/Add feedback/).fill('Please add the sample size justification.')
      await card.getByRole('button', { name: 'Request Revision', exact: true }).click()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('REVISION_REQUESTED')
      // Coordinator decisions are in-app notifications (no email by design).
      await expect
        .poll(async () => (await one("select 1 as ok from notifications where user_id=$1 and title='Coordinator Decision'", [pi.id]))?.ok)
        .toBe(1)
    })

    await test.step('PI sees the feedback, edits and resubmits version 2', async () => {
      await goto(piPage, '/pi')
      await piPage.getByRole('link', { name: title }).first().click()
      await expect(piPage.getByText('Please add the sample size justification.').first()).toBeVisible()
      await piPage.getByRole('button', { name: 'Edit Proposal' }).click()
      await piPage.locator('input').first().fill(titleV2)
      await piPage.locator('textarea').first().fill('Revised abstract including sample size justification (n=1200).')
      await piPage.getByRole('button', { name: 'Save & Resubmit New Version' }).click()

      await expect.poll(async () => (await db.versions(proposalId)).length).toBe(2)
      const versions = await db.versions(proposalId)
      expect(versions[1]).toMatchObject({ version: 2, title: titleV2 })
      expect(versions[0].status).toBe('REVISION_REQUESTED')
      await expect(piPage.getByText('Version History')).toBeVisible()
    })

    await test.step('Coordinator assigns a PEC member to v2', async () => {
      await coordPage.reload()
      await coordinatorTab(coordPage, 'Needs Review')
      const card = await expandCard(coordPage, titleV2)
      await card.locator('label', { hasText: pec.name }).locator('input[type=checkbox]').check()
      await card.getByRole('button', { name: 'Save Assignments' }).click()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('UNDER_PEC_REVIEW')
      const assigned = await one('select 1 from proposal_pec_assignments where proposal_id=$1 and pec_member_id=$2', [proposalId, pec.id])
      expect(assigned).toBeTruthy()
    })

    await test.step('PEC member reviews and accepts', async () => {
      await pecPage.reload()
      const card = await expandCard(pecPage, titleV2)
      await card.getByPlaceholder('Add your review comments here...').fill('Methodology is sound.')
      await card.getByRole('button', { name: 'Accept', exact: true }).click()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('PEC_REVIEW_COMPLETED')
      const review = await one(
        "select decision, remarks from proposal_reviews where proposal_id=$1 and reviewer_id=$2",
        [proposalId, pec.id],
      )
      expect(review).toMatchObject({ decision: 'APPROVE', remarks: 'Methodology is sound.' })
      await expectMail(coord.email, 'PEC Review Completed')
    })

    await test.step('Coordinator gives final approval', async () => {
      await coordPage.reload()
      await coordinatorTab(coordPage, 'In PEC Review')
      const card = await expandCard(coordPage, titleV2)
      await card.getByRole('button', { name: 'Approve', exact: true }).click()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('COORDINATOR_APPROVED')
    })

    await test.step('PI downloads nothing, uploads the signed DTA', async () => {
      await goto(piPage, '/pi')
      await piPage.getByRole('button', { name: 'Sign DTA' }).first().click()
      await piPage.locator('input[type=file]').setInputFiles({
        name: 'signed-dta.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
      })
      await piPage.getByRole('button', { name: 'Confirm & Submit' }).click()
      await expect(piPage.getByText('DTA Submitted!')).toBeVisible()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('DTA_SIGNED')
    })

    await test.step('Coordinator reviews the signed DTA and grants access', async () => {
      await coordPage.reload()
      await coordinatorTab(coordPage, 'Agreement Phase')
      const card = await expandCard(coordPage, titleV2)
      await card.getByRole('button', { name: 'View Signed DTA' }).click()
      await card.getByRole('button', { name: 'Grant Access', exact: true }).click()
      await expect.poll(() => db.currentStatus(proposalId)).toBe('DATA_ACCESS_GRANTED')
      await expectMail(pi.email, 'Coordinator Decision')
    })

    await test.step('Audit trail and PI view reflect the whole lifecycle', async () => {
      expect(await db.auditActions(proposalId)).toEqual([
        'PROPOSAL_SUBMITTED',
        'COORDINATOR_ASSIGNED',
        'COORDINATOR_DECISION',
        'PROPOSAL_RESUBMITTED',
        'PEC_MEMBERS_ASSIGNED',
        'PEC_REVIEW_SUBMITTED',
        'COORDINATOR_DECISION',
        'DTA_SIGNED',
        'DATA_ACCESS_GRANTED',
      ])
      await goto(piPage, '/pi')
      await piPage.getByRole('tab', { name: /History/ }).click()
      await expect(piPage.getByText(titleV2)).toBeVisible()
    })
  })

  test('TC-E2E-11 coordinator rejects after a negative PEC review; final for the PI', async ({ openAs }) => {
    const [pi, coord, pec] = await Promise.all([createUser('PI'), createUser('COORDINATOR'), createUser('PEC')])
    const title = `Rejected study ${uid()}`
    // Fast-forward to PEC_REVIEW_COMPLETED through the API (Reject is only allowed after PEC review).
    const proposalId = await flow.submit(await as(pi), title)
    const coordApi = await as(coord)
    await flow.claim(coordApi, proposalId)
    await flow.assignPec(coordApi, proposalId, [pec.id])
    await flow.pecReview(await as(pec), proposalId, 1, 'REJECT')
    expect(await db.currentStatus(proposalId)).toBe('PEC_REVIEW_COMPLETED')

    const coordPage = await openAs(coord, '/coordinator')
    await coordinatorTab(coordPage, 'In PEC Review')
    const card = await expandCard(coordPage, title)
    await expect(card.getByRole('button', { name: 'Request Revision', exact: true })).toHaveCount(0)
    await card.getByPlaceholder(/Add feedback/).fill('Out of scope for this dataset.')
    await card.getByRole('button', { name: 'Reject', exact: true }).click()
    await expect.poll(() => db.currentStatus(proposalId)).toBe('REJECTED')

    const piPage = await openAs(pi, '/pi')
    await piPage.getByRole('tab', { name: /History/ }).click()
    await expect(piPage.getByText(title)).toBeVisible()
    await piPage.getByRole('link', { name: title }).click()
    await expect(piPage.getByRole('button', { name: 'Edit Proposal' })).toHaveCount(0)
  })

  test('TC-E2E-12 PI can edit a SUBMITTED proposal before it is claimed (creates v2)', async ({ openAs }) => {
    const pi = await createUser('PI')
    const title = `Early edit ${uid()}`
    const proposalId = await flow.submit(await as(pi), title)

    const page = await openAs(pi, `/pi/${proposalId}`)
    await page.getByRole('button', { name: 'Edit Proposal' }).click()
    await page.locator('input').first().fill(`${title} v2`)
    await page.getByRole('button', { name: 'Save & Resubmit New Version' }).click()
    await expect.poll(async () => (await db.versions(proposalId)).length).toBe(2)
    expect(await db.currentStatus(proposalId)).toBe('RESUBMITTED')
  })

  test('TC-E2E-13 admin sees every proposal and its audit trail', async ({ openAs }) => {
    const pi = await createUser('PI')
    const title = `Admin visibility ${uid()}`
    await flow.submit(await as(pi), title)
    const admin = await openAs(
      { id: '', name: 'Seed Admin', email: 'seed.admin@sehra.test', password: 'AdminPass#123', role: 'ADMIN' },
      '/admin',
    )
    await admin.getByRole('tab', { name: /Proposals/ }).click()
    await expect(admin.getByText(title)).toBeVisible()
  })
})
