import { createSign, generateKeyPairSync } from 'node:crypto'

/**
 * Helpers for session-token tampering in bypass tests. Nothing here can produce a token
 * the app should accept: they are either signed with an attacker's own key, unsigned,
 * or a real token with an edited payload.
 */
const b64url = (input: Buffer | string) =>
  Buffer.from(input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

export function decodePayload(token: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
}

/** Keep the real header + signature, swap in a modified payload. */
export function tamperPayload(token: string, patch: Record<string, unknown>) {
  const [h, , s] = token.split('.')
  return `${h}.${b64url(JSON.stringify({ ...decodePayload(token), ...patch }))}.${s}`
}

/** A well-formed RS256 token signed with a key the attacker generated. */
export function forgeWithOwnKey(payload: Record<string, unknown>) {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const body = b64url(JSON.stringify(payload))
  const sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(privateKey)
  return `${head}.${body}.${b64url(sig)}`
}

/** Classic "alg: none" downgrade. */
export function unsignedToken(payload: Record<string, unknown>) {
  return `${b64url(JSON.stringify({ alg: 'none', typ: 'JWT' }))}.${b64url(JSON.stringify(payload))}.`
}
