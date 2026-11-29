# SEHRA – End-to-End Test Plan

CSE731 Software Testing · Course Final Project (Term I, 2026-27)

## 1. Application under test

**SEHRA (Secure Exchange of Health Record Access)** manages research-data access proposals.
A Principal Investigator (PI) submits a proposal, a Coordinator triages it, Protocol Evaluation
Committee (PEC) members review it, and after approval the PI signs a Data Transfer Agreement
(DTA) before the Coordinator grants data access. Admins verify new accounts.

| Tier | Technology |
|---|---|
| Web UI | React 19, TanStack Start/Router/Query (SSR + hydration), Vite, Tailwind, zod form validation |
| Application servers | 3 Spring Boot 4 services (Java 21): `auth-service`, `backend`, `notification-service` |
| Database | PostgreSQL 16 (schema `script.sql`) |
| Mail | SMTP via Spring Mail (Mailpit in the test environment) |
| Session | RS256-signed JWT in an `HttpOnly` cookie `jwt_token` |

### Architecture

```mermaid
flowchart LR
    subgraph Browser
      UI["React UI (SSR + hydration)<br/>route guards · zod forms"]
    end
    subgraph "Frontend server :3000 (Vite)"
      SSR[SSR renderer]
      PX{{"proxy<br/>/auth → :8082<br/>/api → :8081<br/>/api/notifications → :8083"}}
    end
    AUTH["auth-service :8082<br/>signup · login · /auth/me · logout<br/>signs JWT (RSA private key)"]
    BE["backend :8081<br/>PI · Coordinator · PEC · Admin APIs<br/>verifies JWT (public key) · role rules · audit log"]
    NS["notification-service :8083<br/>in-app notifications · e-mail<br/>internal API key + JWT"]
    DB[("PostgreSQL<br/>users · proposals · versions<br/>reviews · DTA · audit · notifications")]
    MAIL[("SMTP<br/>(Mailpit in tests)")]

    UI -- "HTTP + jwt_token cookie" --> PX
    UI -. "initial HTML" .- SSR
    SSR -- "/auth/me" --> PX
    PX --> AUTH & BE & NS
    BE -- "internal API key" --> NS
    AUTH --> DB
    BE --> DB
    NS --> DB
    NS --> MAIL
```

### Proposal lifecycle (the critical workflow)

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: PI uploads
    SUBMITTED --> RESUBMITTED: PI edits before claim
    SUBMITTED --> UNDER_COORDINATOR_REVIEW: Coordinator claims
    RESUBMITTED --> UNDER_COORDINATOR_REVIEW: Coordinator claims
    UNDER_COORDINATOR_REVIEW --> REVISION_REQUESTED: Request revision
    REVISION_REQUESTED --> UNDER_COORDINATOR_REVIEW: PI resubmits (new version)
    UNDER_COORDINATOR_REVIEW --> UNDER_PEC_REVIEW: Assign PEC members
    UNDER_PEC_REVIEW --> PEC_REVIEW_COMPLETED: all PEC reviews in
    PEC_REVIEW_COMPLETED --> COORDINATOR_APPROVED: Approve
    PEC_REVIEW_COMPLETED --> REJECTED: Reject
    COORDINATOR_APPROVED --> DTA_SIGNED: PI uploads signed DTA
    DTA_SIGNED --> DATA_ACCESS_GRANTED: Grant access
    DTA_SIGNED --> DTA_SENT: Submit again
    DTA_SENT --> DTA_SIGNED: PI re-uploads
    REJECTED --> [*]
    DATA_ACCESS_GRANTED --> [*]
```

## 2. Test environment

Everything runs locally in Docker (`docker compose up -d --build`), isolated from the team's
cloud database:

| Container | Purpose |
|---|---|
| `db` | PostgreSQL 16, initialised from `script.sql` + `docker/02-schema-fix.sql` |
| `mailpit` | Fake SMTP server; captured mail is inspected through its REST API (`:8025`) |
| `keygen` | Generates a throw-away RSA key pair shared by the three services (no keys in git) |
| `auth-service`, `backend`, `notification-service` | Built from source in this repository |
| `frontend` | Vite dev server with proxy targets pointed at the service containers |

Before each run `e2e/global-setup.ts` truncates all tables, seeds one admin directly in
the DB and empties the Mailpit inbox, so every run starts from the same state. Tests create
their own users and proposals with unique suffixes, so they can run in parallel and in
three browsers against one database.

## 3. Testing problems considered

| # | Problem | How it is tested |
|---|---|---|
| P1 | **Registration and authentication**: signup, admin verification gate, login, session persistence, logout, account disabling | `tests/e2e/auth-registration.spec.ts` (UI + DB + e-mail) |
| P2 | **Critical workflow with DB updates**: the whole proposal lifecycle across three roles, including revision/resubmission, PEC review, DTA upload and access grant | `tests/e2e/proposal-workflow.spec.ts` (UI of three roles at once; DB, audit log, notifications and e-mail checked after every step) |
| P3 | **Form validation errors**: every client rule shows its message, no request is sent, DB unchanged; server errors are surfaced | `tests/ui/form-validation.spec.ts` |
| P4 | **Unauthorized access**: route guards, role separation, URL tampering, mid-session cookie loss, disabled accounts | `tests/ui/access-control.spec.ts`, `tests/bypass/authorization.spec.ts` |
| P5 | **Network failures**: refused/reset connections, 5xx responses, slow responses, going offline, a dependent service down, JavaScript bundle not loaded | `tests/ui/network-failures.spec.ts` |
| P6 | **Client-side bypass**: does the server enforce what the client enforces? | `tests/bypass/*.spec.ts` (see §4) |

## 4. Client-side testing technique: bypass testing

SEHRA puts many of its rules in the browser: zod schemas for forms, route guards, buttons that
only appear in the right workflow state, and lists that only show a user's own records. **Bypass
testing** (Offutt et al.) generates test inputs by *violating* each client-side constraint and
sending the request straight to the server, skipping the UI. Each client rule gives one or more
test cases, and the server must reject the request as the UI would (and never with a 5xx).

| Client-side constraint (source) | Bypass test cases |
|---|---|
| Password policy: 8+ chars, upper, lower, digit, special (`signup/schema.ts`) | TC-BP-01, TC-BP-02 |
| Name required / min length | TC-BP-03, TC-BP-04 |
| Email format + "proper domain" refinement | TC-BP-05, TC-BP-06, TC-BP-12 |
| Role picked from a fixed `<select>` | TC-BP-07, TC-BP-08, **TC-BP-10 (ADMIN)** |
| PEC needs expertise area | TC-BP-09 |
| Proposal form: title ≥ 2, description, team lead, team details | TC-BP-20, TC-BP-21, TC-BP-22, TC-FV-21 |
| Only owned fields are sent (hidden fields) | TC-BP-23 (mass assignment) |
| JSON-only client | TC-BP-13, TC-BP-24 |
| Decision values come from buttons | TC-BP-25, TC-BP-26 |
| DTA picker labelled "PDF" | TC-BP-27 |
| Route guards hide other roles' pages | TC-AZ-01, TC-AZ-02 |
| UI lists only your own proposals / assignments | TC-AZ-10 … TC-AZ-16 (IDOR) |
| Buttons only appear in the right state | TC-AZ-20 … TC-AZ-25 (workflow skipping) |
| Session data held by the client (JWT cookie) | TC-ST-01 … TC-ST-09 (tampering, forging, replay, cookie flags) |

The bypass tests use Playwright's `APIRequestContext` against the same origin and proxy the
browser uses, with the session cookie a real login returned. Expected results come from the
client-side rules (the UI's specification) plus "invalid input gives 4xx, never 5xx".

## 5. Tool choice

| Need | Choice | Why |
|---|---|---|
| Browser automation | **Playwright Test** (TypeScript) | One API for Chromium, Firefox and WebKit; auto-waiting; several isolated browser contexts per test (PI, Coordinator and PEC logged in at once); `page.route()` and `context.setOffline()` for network-failure injection; traces, video and screenshots on failure |
| HTTP-level bypass tests | Playwright `APIRequestContext` | Same runner and reporter as the UI tests; shares cookies with browser contexts (`storageState`); no separate Postman collection to keep in sync |
| DB assertions / reset | `pg` (node-postgres) | Checks that UI actions really changed the database |
| E-mail assertions | Mailpit REST API | No real mail server or inbox needed |
| Environment | Docker Compose | One command, repeatable, no cloud DB, no secrets |

No AI agents or agentic testing frameworks are used: the tests are ordinary deterministic
Playwright scripts.

## 6. Browser compatibility

| Project | Engine | Playwright device profile | Runs |
|---|---|---|---|
| `chromium` | Chromium (Chrome/Edge) | Desktop Chrome, 1280×720 | all UI + E2E tests |
| `firefox` | Gecko | Desktop Firefox, 1280×720 | all UI + E2E tests |
| `webkit` | WebKit (Safari) | Desktop Safari, 1280×720 | all UI + E2E tests |
| `api` | – | – | bypass tests (browser-independent, run once) |

Per-browser results are in [test-results.md](test-results.md).

## 7. Entry / exit criteria

* Entry: `docker compose up -d --build` healthy; `global-setup` can reach `/login` and `/auth/me`.
* Exit: every test case executed in every applicable project. Each failure is traced to a
  reproducible defect in [bug-reports.md](bug-reports.md) (no unexplained or flaky failures).
