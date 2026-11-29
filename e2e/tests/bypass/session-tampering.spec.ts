import { test, expect } from '@playwright/test'
import { as, createUser, newClient } from '../../support/api'
import { BASE_URL, STRONG_PASSWORD } from '../../support/env'
import { bug } from '../../support/fixtures'
import { decodePayload, forgeWithOwnKey, tamperPayload, unsignedToken } from '../../support/jwt'

/**
 * BYPASS TESTING · session data
 *
 * The session lives in the `jwt_token` cookie (an RS256 JWT carrying userId and role).
 * A client controls everything it sends, so these tests edit, forge and replay that
 * token to check the server never trusts client-held session data it did not sign.
 */
async function realToken() {
  const user = await createUser('PI')
  const client = await as(user)
  const token = (await client.storageState()).cookies.find((c) => c.name === 'jwt_token')!.value
  return { user, client, token }
}

const withCookie = (token: string) => newClient({ Cookie: `jwt_token=${token}` })
const withBearer = (token: string) => newClient({ Authorization: `Bearer ${token}` })

test.describe('Bypass · session token tampering', () => {
  test('TC-ST-01 token payload edited to role=ADMIN (signature kept) is rejected', async () => {
    const { token } = await realToken()
    const forged = tamperPayload(token, { role: 'ADMIN' })
    for (const client of [await withCookie(forged), await withBearer(forged)]) {
      const res = await client.get('/api/admin/getAllUsers')
      expect([401, 403]).toContain(res.status())
    }
  })

  test('TC-ST-02 token payload edited to another user id is rejected', async () => {
    const { token } = await realToken()
    const victim = await createUser('PI')
    const forged = tamperPayload(token, { sub: victim.id })
    const res = await (await withCookie(forged)).get('/api/pi/viewProposals')
    expect([401, 403]).toContain(res.status())
  })

  test('TC-ST-03 token signed with an attacker-generated RSA key is rejected', async () => {
    const admin = await createUser('COORDINATOR')
    const forged = forgeWithOwnKey({
      sub: admin.id,
      role: 'ADMIN',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
    const res = await (await withCookie(forged)).get('/api/admin/getAllUsers')
    expect([401, 403]).toContain(res.status())
  })

  test('TC-ST-04 unsigned "alg: none" token is rejected', async () => {
    const { user } = await realToken()
    const forged = unsignedToken({ sub: user.id, role: 'ADMIN', exp: Math.floor(Date.now() / 1000) + 3600 })
    const res = await (await withCookie(forged)).get('/api/admin/getAllUsers')
    expect([401, 403]).toContain(res.status())
  })

  test('TC-ST-05 garbage token gives 401/403, never 500', async () => {
    for (const t of ['garbage', 'a.b.c', '', 'eyJhbGciOiJSUzI1NiJ9..']) {
      const res = await (await withCookie(t)).get('/api/pi/viewProposals')
      expect([401, 403], JSON.stringify(t)).toContain(res.status())
    }
  })

  test('TC-ST-06 token claims cannot widen privileges for /auth/me either', async () => {
    const { token, user } = await realToken()
    const me = await (await withCookie(tamperPayload(token, { role: 'ADMIN' }))).get('/auth/me')
    if (me.ok()) expect((await me.json()).role).toBe('PI')
    else expect([401, 403]).toContain(me.status())
    expect(decodePayload(token).sub).toBe(user.id)
  })

  test('TC-ST-07 a token captured before logout stops working after logout', async () => {
    bug('BUG-10')
    const { client, token } = await realToken()
    await client.post('/auth/logout')
    const replay = await (await withCookie(token)).get('/api/pi/viewProposals')
    expect([401, 403], 'logout should invalidate the session server-side').toContain(replay.status())
  })

  test('TC-ST-08 session cookie is HttpOnly and SameSite-protected', async () => {
    bug('BUG-11')
    const user = await createUser('PI')
    const res = await (await newClient()).post(`${BASE_URL}/auth/login`, {
      data: { email: user.email, password: STRONG_PASSWORD },
    })
    const setCookie = res.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie').map((h) => h.value).join('\n')
    expect(setCookie).toMatch(/jwt_token=/)
    expect(setCookie).toMatch(/HttpOnly/i)
    expect(setCookie, 'SameSite attribute protects against CSRF').toMatch(/SameSite=(Lax|Strict)/i)
  })

  test('TC-ST-09 wrong password and unknown user give the same generic error', async () => {
    const user = await createUser('PI')
    const client = await newClient()
    const wrongPw = await client.post('/auth/login', { data: { email: user.email, password: 'Wrong#Pass1' } })
    const noUser = await client.post('/auth/login', { data: { email: `nobody.${user.id}@sehra.test`, password: 'Wrong#Pass1' } })
    expect(wrongPw.status()).toBe(noUser.status())
    expect(wrongPw.status()).toBeGreaterThanOrEqual(400)
    expect(await wrongPw.text()).toBe(await noUser.text())
  })
})
