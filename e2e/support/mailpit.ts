import { expect, request } from '@playwright/test'
import { MAILPIT_URL } from './env'

interface MailSummary {
  Subject: string
  To: { Address: string }[]
}

/** Messages the fake SMTP server (Mailpit) received for one recipient. */
export async function mailsTo(address: string): Promise<MailSummary[]> {
  const ctx = await request.newContext()
  const res = await ctx.get(`${MAILPIT_URL}/api/v1/search`, {
    params: { query: `to:"${address}"`, limit: 50 },
  })
  const body = await res.json()
  await ctx.dispose()
  return body.messages ?? []
}

/** Emails are sent asynchronously by notification-service, so poll. */
export async function expectMail(address: string, subject: string) {
  await expect
    .poll(async () => (await mailsTo(address)).map((m) => m.Subject), { timeout: 20_000 })
    .toContain(subject)
}
