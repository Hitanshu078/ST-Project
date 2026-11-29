# SEHRA · End-to-End Functional Testing

CSE731 Software Testing, Course Final Project (Term I, 2026-27).

This repository contains:

* **The application under test:** SEHRA (Secure Exchange of Health Record Access), a
  full-stack web app built with React (TanStack Start) and Spring Boot microservices on
  PostgreSQL. Source is in `auth-service/`, `backend/`, `notification-service/`, `frontend/`
  and `script.sql`, imported from the team repository with its full commit history
  ([original README](docs/SEHRA-app-README.md)).
* **A self-contained test environment:** `docker-compose.yml` runs the whole stack with a
  local PostgreSQL and a fake SMTP server (Mailpit). No cloud DB, no real e-mail, no secrets.
* **The automated test suite:** `e2e/`, Playwright (TypeScript) across Chromium, Firefox and WebKit.
* **Test documentation:** `docs/`.

| Document | Contents |
|---|---|
| [docs/test-plan.md](docs/test-plan.md) | Architecture diagram, testing problems, bypass-testing technique, tool choice, browser compatibility |
| [docs/test-cases.md](docs/test-cases.md) | List of all test cases |
| [docs/test-results.md](docs/test-results.md) | Execution summary: pass/fail rates per browser and per suite |
| [docs/bug-reports.md](docs/bug-reports.md) | Defects found, with steps, expected vs actual, severity |
| [report/IMT2023055_IMT2023100.pdf](report/IMT2023055_IMT2023100.pdf) | **Submitted project report (PDF)**, LaTeX source in `report/` |

## 1. Prerequisites

* Docker Desktop (or Docker Engine + Compose v2)
* Node.js 18+ (for the test runner only)

Java, Maven and PostgreSQL are **not** needed on the host; they run inside containers.

## 2. Start the application

```bash
docker compose up -d --build      # first build takes a few minutes (Maven + npm)
```

| URL | What |
|---|---|
| http://localhost:3000 | SEHRA web app |
| http://localhost:8025 | Mailpit inbox (all e-mails the app sends) |
| localhost:15432 | PostgreSQL (`sehra` / `sehra`, db `sehra`) |

The first admin has to be created in the database (there's deliberately no UI for it; see
BUG-01). The test suite does this itself. To do it by hand:

```bash
docker compose exec db psql -U sehra -d sehra -c "with u as (insert into users(email,password_hash,role,access_enabled) values ('admin@sehra.test', crypt('AdminPass#123', gen_salt('bf',12)), 'ADMIN', true) returning id) insert into admins(id,user_id,name) select id,id,'Admin' from u;"
```

Stop with `docker compose down` (add `-v` to also drop the generated keys).

## 3. Run the tests

```bash
cd e2e
npm install
npx playwright install --with-deps chromium firefox webkit
npm test                       # everything: api (bypass) + chromium + firefox + webkit
npm run test:chromium          # quicker: bypass + Chromium only
npm run report                 # open the HTML report (traces, screenshots, videos of failures)
npm run summary                # Markdown pass/fail tables from reports/results.json
```

**Warning:** each run **wipes the database** of the Docker stack (`e2e/global-setup.ts`).

### Test layout

```
e2e/
├── playwright.config.ts        projects: api, chromium, firefox, webkit
├── global-setup.ts             wait for stack · truncate DB · seed admin · clear inbox
├── support/                    API helpers, DB access, Mailpit, JWT tampering, UI helpers
└── tests/
    ├── e2e/                    end-to-end workflows through the UI (+ DB / e-mail checks)
    │   ├── auth-registration.spec.ts
    │   └── proposal-workflow.spec.ts
    ├── ui/                     negative & edge cases in the browser
    │   ├── form-validation.spec.ts
    │   ├── access-control.spec.ts
    │   └── network-failures.spec.ts
    └── bypass/                 client-side BYPASS testing (direct HTTP, UI skipped)
        ├── input-validation.spec.ts
        ├── authorization.spec.ts
        └── session-tampering.spec.ts
```

## 4. Changes made to the application for testing

The application source is unchanged except for:

1. `frontend/vite.config.ts`: proxy targets read from `AUTH_URL` / `BACKEND_URL` /
   `NOTIFICATION_URL` (same defaults as before), and `DISABLE_NETLIFY=1` skips the Netlify
   dev plugin, which can't start inside a container.
2. `docker/02-schema-fix.sql`: run after `script.sql` in the test DB to work around
   **BUG-02** (without it no review or decision can be stored on a fresh database).

The defects the tests found were **not** fixed. They are reported in
[docs/bug-reports.md](docs/bug-reports.md), and the tests that expose them fail on purpose.
