import { Pool } from 'pg'
import { DB_URL } from './env'

/**
 * Direct database access, used to
 *  - reset and seed state before a run, and
 *  - assert that UI/API actions really changed the database (the brief requires
 *    end-to-end tests that result in database updates).
 */
let pool: Pool | undefined
function getPool() {
  pool ??= new Pool({ connectionString: DB_URL, max: 4 })
  return pool
}

export async function query<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const res = await getPool().query(sql, params)
  return res.rows as T[]
}

export async function one<T = any>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return (await query<T>(sql, params))[0]
}

export async function closeDb() {
  await pool?.end()
  pool = undefined
}

export const db = {
  userByEmail: (email: string) =>
    one<{ id: string; email: string; role: string; access_enabled: boolean }>(
      'select id, email, role, access_enabled from users where email = $1',
      [email.toLowerCase()],
    ),
  proposalByTitle: (title: string) =>
    one<{ proposal_id: string; pi_id: string; current_version: number }>(
      `select p.id as proposal_id, p.pi_id, p.current_version
         from proposals p join proposal_versions v on v.proposal_id = p.id
        where v.title = $1 order by p.created_at desc limit 1`,
      [title],
    ),
  versions: (proposalId: string) =>
    query<{ version: number; title: string; abstract: string; status: string }>(
      'select version, title, abstract, status from proposal_versions where proposal_id = $1 order by version',
      [proposalId],
    ),
  currentStatus: async (proposalId: string) =>
    (
      await one<{ status: string }>(
        `select v.status from proposals p join proposal_versions v
            on v.proposal_id = p.id and v.version = p.current_version where p.id = $1`,
        [proposalId],
      )
    )?.status,
  auditActions: async (proposalId: string) =>
    (
      await query<{ action: string }>(
        'select action from proposal_audit_logs where proposal_id = $1 order by timestamp',
        [proposalId],
      )
    ).map((r) => r.action),
  coordinatorOf: async (proposalId: string) =>
    (
      await one<{ coordinator_id: string }>(
        'select coordinator_id from proposal_coordinator_assignments where proposal_id = $1',
        [proposalId],
      )
    )?.coordinator_id,
  countProposalsOfPi: async (piId: string) =>
    Number(
      (await one<{ n: string }>('select count(*) as n from proposals where pi_id = $1', [piId]))?.n ?? 0,
    ),
}
