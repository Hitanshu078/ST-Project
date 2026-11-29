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

Then load the demo accounts (once the containers are up, about 30 s after the command above):

```bash
# bash / macOS / Linux
docker compose exec -T db psql -U sehra -d sehra < docker/seed-demo.sql
```

```powershell
# Windows PowerShell
Get-Content docker/seed-demo.sql | docker compose exec -T db psql -U sehra -d sehra
```

Stop with `docker compose down` (add `-v` to also drop the generated keys).

## 3. Using the app

SEHRA handles **requests for access to sensitive research data**. A researcher (PI) submits a
proposal. A coordinator triages it and sends it to expert reviewers (PEC). After approval, the PI
signs a Data Transfer Agreement (DTA), and the coordinator then grants access to the data.

### Demo accounts

`docker/seed-demo.sql` creates these accounts. **The password for all of them is `Demo#1234`.**

| Role | E-mail | Name | Lands on |
|---|---|---|---|
| Admin | `admin@sehra.demo` | Asha Admin | `/admin` |
| PI (researcher) | `pi@sehra.demo` | Dr Priya Iyer | `/pi` |
| PI (researcher) | `pi2@sehra.demo` | Dr Rahul Menon | `/pi` |
| Coordinator | `coordinator@sehra.demo` | Kavya Coordinator | `/coordinator` |
| PEC member | `pec1@sehra.demo` | Dr Neel Sharma (Neurology) | `/pec` |
| PEC member | `pec2@sehra.demo` | Dr Anita Rao (Biostatistics) | `/pec` |
| PI, **not yet approved** | `pending@sehra.demo` | Dr Pending Person | "Account Access Restricted" page |

It also creates two submitted proposals (one from each PI), so the coordinator's
**Unclaimed** queue isn't empty. The script can safely be run again. Running the test suite
**wipes the database**, so run the seed again afterwards.

### What each role can do

| Role | Main actions |
|---|---|
| **Admin** | Enable/disable accounts (every new signup starts disabled), view all users (by role), all proposals and coordinator/PEC review statistics. The audit log is only available via the API (`/api/admin/getAllAuditLogs`) |
| **PI** | Submit a proposal, edit it until it is claimed, follow its status, see coordinator feedback and version history, resubmit after a revision request, sign the DTA |
| **Coordinator** | Claim proposals, request a revision, assign PEC members, approve/reject after the PEC review, check the signed DTA and grant data access |
| **PEC member** | Review the proposals assigned to them and Accept/Reject with comments |

### A full walkthrough (about 5 minutes)

Use a separate browser profile or a private window for each role, so several people can
be logged in at the same time.

1. **PI**: log in as `pi@sehra.demo` → **New Proposal** → fill in the title and description → **Submit Proposal**.
   It appears on the PI dashboard as *Submitted*.
2. **Coordinator**: log in as `coordinator@sehra.demo` → **Unclaimed** tab → **Claim Proposal**.
3. *(optional)* Coordinator → **Needs Review** → open the proposal → write a remark →
   **Request Revision**. PI → open the proposal → read the feedback → **Edit Proposal** →
   **Save & Resubmit New Version** (a new version appears under *Version History*).
4. **Coordinator** → **Needs Review** → open the proposal → tick one or more PEC members →
   **Save Assignments**.
5. **PEC**: log in as `pec1@sehra.demo` → open the proposal → add a comment → **Accept**
   (or **Reject**). Once every assigned member has reviewed it, it moves on.
6. **Coordinator** → **In PEC Review** → open it → **Approve** (or **Reject**). Approve/Reject
   only become possible after the PEC review is complete.
7. **PI** → **Sign DTA** on the proposal → download the template → upload any PDF as the
   "signed" copy → **Confirm & Submit**.
8. **Coordinator** → **Agreement Phase** → **View Signed DTA** → **Grant Access**. The proposal
   ends as *Data Access Granted* and the PI gets an e-mail.

Along the way:
* The **bell icon** in the header shows in-app notifications. E-mails (account approval, PEC
  review completed, access granted, …) go to **Mailpit**: open http://localhost:8025.
* **New accounts:** anyone can sign up at `/signup` (a PEC member also needs an expertise
  area). The account stays on the *Account Access Restricted* page until the admin opens the
  **Admin Dashboard**, searches for it and clicks **Enable Access**. Try it with
  `pending@sehra.demo`.
* The signup form also offers an *Admin* role, and an admin signup is active straight away.
  That's a known security bug (BUG-01), not a feature: use the seeded admin instead.

## 4. Run the tests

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

## 5. Changes made to the application for testing

The application source is unchanged except for:

1. `frontend/vite.config.ts`: proxy targets read from `AUTH_URL` / `BACKEND_URL` /
   `NOTIFICATION_URL` (same defaults as before), and `DISABLE_NETLIFY=1` skips the Netlify
   dev plugin, which can't start inside a container.
2. `docker/02-schema-fix.sql`: run after `script.sql` in the test DB to work around
   **BUG-02** (without it no review or decision can be stored on a fresh database).

The defects the tests found were **not** fixed. They are reported in
[docs/bug-reports.md](docs/bug-reports.md), and the tests that expose them fail on purpose.
