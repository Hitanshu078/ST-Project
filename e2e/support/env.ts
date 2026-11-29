/** Where the dockerised stack is reachable (see ../docker-compose.yml). */
export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
export const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8025'
export const DB_URL =
  process.env.DB_URL ?? 'postgres://sehra:sehra@localhost:15432/sehra'

/** Seeded by global-setup directly in the database. */
export const SEED_ADMIN = {
  email: 'seed.admin@sehra.test',
  password: 'AdminPass#123',
  name: 'Seed Admin',
}

/** Satisfies both the client rules (upper, lower, digit, special, 8+) and the server rules. */
export const STRONG_PASSWORD = 'TestPass#123'
