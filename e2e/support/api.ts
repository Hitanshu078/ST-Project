import { APIRequestContext, request } from '@playwright/test'
import { BASE_URL, SEED_ADMIN, STRONG_PASSWORD } from './env'
import { db } from './db'

export type ApiRole = 'PI' | 'COORDINATOR' | 'PEC' | 'ADMIN'

export interface TestUser {
  id: string
  name: string
  email: string
  password: string
  role: ApiRole
}

/** Short unique suffix so parallel tests/browsers never collide on emails or titles. */
export function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** A fresh, cookie-less HTTP client pointed at the app (same origin the browser uses). */
export function newClient(extraHTTPHeaders?: Record<string, string>) {
  return request.newContext({ baseURL: BASE_URL, extraHTTPHeaders })
}

export async function signupRaw(client: APIRequestContext, body: Record<string, unknown>) {
  return client.post('/auth/signup', { data: body })
}

/** Logs in and returns a client that carries the HttpOnly jwt_token cookie. */
export async function loginClient(email: string, password: string) {
  const client = await newClient()
  const res = await client.post('/auth/login', { data: { email, password } })
  if (!res.ok()) throw new Error(`login ${email} failed: ${res.status()} ${await res.text()}`)
  return client
}

let adminClient: APIRequestContext | undefined
export async function asAdmin() {
  adminClient ??= await loginClient(SEED_ADMIN.email, SEED_ADMIN.password)
  return adminClient
}

/** Sign up through the API and (optionally) have the admin enable the account. */
export async function createUser(
  role: Exclude<ApiRole, 'ADMIN'>,
  opts: { enabled?: boolean; name?: string; expertiseArea?: string } = {},
): Promise<TestUser> {
  const tag = uid()
  const user = {
    name: opts.name ?? `${role[0]}${role.slice(1).toLowerCase()} ${tag}`,
    email: `${role.toLowerCase()}.${tag}@sehra.test`,
    password: STRONG_PASSWORD,
    role,
  }
  const client = await newClient()
  const res = await signupRaw(client, {
    ...user,
    expertiseArea: role === 'PEC' ? (opts.expertiseArea ?? 'Cardiology') : undefined,
  })
  await client.dispose()
  if (res.status() !== 201) throw new Error(`signup failed ${res.status()} ${await res.text()}`)
  const row = await db.userByEmail(user.email)
  if (!row) throw new Error('user row missing after signup')
  if (opts.enabled !== false) await setAccess(row.id, true)
  return { ...user, id: row.id }
}

export async function setAccess(userId: string, accessEnabled: boolean) {
  const res = await (await asAdmin()).post('/api/admin/setUserAccess', {
    data: { userId, accessEnabled },
  })
  if (!res.ok()) throw new Error(`setUserAccess failed ${res.status()} ${await res.text()}`)
}

export const as = (u: TestUser) => loginClient(u.email, u.password)

/** API shortcuts used to put a proposal into a given state quickly (setup only). */
export const flow = {
  async submit(pi: APIRequestContext, title: string, abstractText = `Abstract for ${title}`) {
    const res = await pi.post('/api/pi/uploadProposal', { data: { title, abstractText } })
    if (res.status() !== 201) throw new Error(`upload failed ${res.status()} ${await res.text()}`)
    return (await db.proposalByTitle(title))!.proposal_id
  },
  async claim(coord: APIRequestContext, proposalId: string) {
    const res = await coord.post('/api/coordinator/claimProposal', { data: { proposalId } })
    if (!res.ok()) throw new Error(`claim failed ${res.status()} ${await res.text()}`)
  },
  async assignPec(coord: APIRequestContext, proposalId: string, pecMemberIds: string[]) {
    const res = await coord.post('/api/coordinator/assignPECMembers', { data: { proposalId, pecMemberIds } })
    if (!res.ok()) throw new Error(`assign failed ${res.status()} ${await res.text()}`)
  },
  async pecReview(pec: APIRequestContext, proposalId: string, version: number, decision = 'APPROVE') {
    const res = await pec.post('/api/pec/submitReview', {
      data: { proposalId, version, decision, remarks: 'Reviewed by test' },
    })
    if (!res.ok()) throw new Error(`review failed ${res.status()} ${await res.text()}`)
  },
  async decide(coord: APIRequestContext, proposalId: string, action: 'acceptProposal' | 'rejectProposal' | 'requestRevision', remarks = 'by test') {
    const res = await coord.post(`/api/coordinator/${action}`, { data: { proposalId, remarks } })
    if (!res.ok()) throw new Error(`${action} failed ${res.status()} ${await res.text()}`)
  },
}

/** Minimal valid PDF used for DTA uploads. */
export const TINY_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n',
)
