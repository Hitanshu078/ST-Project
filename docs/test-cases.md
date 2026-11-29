# Test cases

Generated from the Playwright report (`e2e/scripts/test-cases.mjs`). Each row is one test case;
UI test cases run in Chromium, Firefox and WebKit, bypass test cases run once (`api`).
Expected results are the assertions in the named spec file; the "Bug" column links to
[bug-reports.md](bug-reports.md) where a test exposes a defect.

**102 test cases** in 9 spec files.

## Bypass testing: Violating client-side access/workflow constraints, IDOR

Spec: `e2e/tests/bypass/authorization.spec.ts` · Technique: Direct HTTP (UI skipped)

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-AZ-01 | every protected endpoint refuses requests without a session | api |  |
| TC-AZ-02 | PI cannot call other roles' endpoints | api |  |
| TC-AZ-02 | COORDINATOR cannot call other roles' endpoints | api |  |
| TC-AZ-02 | PEC cannot call other roles' endpoints | api |  |
| TC-AZ-03 | a disabled account cannot keep using an already-issued session | api |  |
| TC-AZ-04 | admin cannot disable another admin account | api |  |
| TC-AZ-10 | a PI cannot read another PI's proposal details | api | BUG-04 |
| TC-AZ-11 | a PI cannot read another PI's version history | api | BUG-04 |
| TC-AZ-12 | a PI cannot resubmit (overwrite) another PI's proposal | api | BUG-09 |
| TC-AZ-13 | a PI cannot upload a DTA for another PI's approved proposal | api | BUG-13 |
| TC-AZ-14 | a coordinator cannot decide on a proposal claimed by another coordinator | api |  |
| TC-AZ-15 | a PEC member who is not assigned cannot submit a review | api | BUG-08 |
| TC-AZ-16 | users cannot read someone else's notifications | api |  |
| TC-AZ-17 | a normal user cannot make the platform send arbitrary emails | api |  |
| TC-AZ-20 | coordinator cannot approve/reject before PEC review | api |  |
| TC-AZ-21 | coordinator cannot decide while PEC review is still open | api |  |
| TC-AZ-22 | PI cannot upload a DTA before the proposal is approved | api |  |
| TC-AZ-23 | coordinator cannot grant data access before the DTA is signed | api |  |
| TC-AZ-24 | PI cannot resubmit while the proposal is under active review | api |  |
| TC-AZ-25 | a PEC member cannot review the same version twice | api |  |

## Bypass testing: Violating client-side input constraints

Spec: `e2e/tests/bypass/input-validation.spec.ts` · Technique: Direct HTTP (UI skipped)

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-BP-01 | weak password without upper/digit/special is rejected by the server | api | BUG-05 |
| TC-BP-02 | password shorter than 8 characters is rejected | api |  |
| TC-BP-03 | name shorter than 2 characters is rejected | api |  |
| TC-BP-04 | blank / whitespace-only name is rejected | api |  |
| TC-BP-05 | malformed email is rejected | api |  |
| TC-BP-06 | email without a domain dot (user@localhost) is rejected like the UI does | api | BUG-06 |
| TC-BP-07 | missing role is rejected | api |  |
| TC-BP-08 | unknown role value is rejected with 4xx (not 5xx) | api |  |
| TC-BP-09 | PEC signup without expertise area is rejected and leaves no partial user | api |  |
| TC-BP-10 | self-registration as ADMIN must not yield an active admin session | api | BUG-01 |
| TC-BP-11 | duplicate email with different letter case is rejected | api |  |
| TC-BP-12 | SQL-injection style input is treated as data | api |  |
| TC-BP-13 | malformed JSON body gives 400, not 500 | api |  |
| TC-BP-20 | blank title or abstract is rejected | api |  |
| TC-BP-21 | one-character title (UI requires 2) is rejected by the server | api | BUG-07 |
| TC-BP-22 | very large title (100 KB) is handled without a server error | api |  |
| TC-BP-23 | extra hidden fields cannot set owner or status (mass assignment) | api |  |
| TC-BP-24 | non-JSON content type is rejected with 4xx | api | BUG-14 |
| TC-BP-25 | PEC review with an invalid decision value is rejected with 4xx | api |  |
| TC-BP-26 | claiming a non-existent / malformed proposal id gives 4xx | api |  |
| TC-BP-27 | DTA upload rejects a non-PDF file | api |  |

## Bypass testing (session data): Tampering with client-held session data

Spec: `e2e/tests/bypass/session-tampering.spec.ts` · Technique: Direct HTTP with edited/forged JWT

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-ST-01 | token payload edited to role=ADMIN (signature kept) is rejected | api |  |
| TC-ST-02 | token payload edited to another user id is rejected | api |  |
| TC-ST-03 | token signed with an attacker-generated RSA key is rejected | api |  |
| TC-ST-04 | unsigned "alg: none" token is rejected | api |  |
| TC-ST-05 | garbage token gives 401/403, never 500 | api |  |
| TC-ST-06 | token claims cannot widen privileges for /auth/me either | api |  |
| TC-ST-07 | a token captured before logout stops working after logout | api | BUG-10 |
| TC-ST-08 | session cookie is HttpOnly and SameSite-protected | api | BUG-11 |
| TC-ST-09 | wrong password and unknown user give the same generic error | api |  |

## End-to-end workflow: Registration, admin verification, login/logout

Spec: `e2e/tests/e2e/auth-registration.spec.ts` · Technique: UI + DB + e-mail assertions

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-E2E-01 | PI signs up; account is stored as pending in the DB | chromium, firefox, webkit |  |
| TC-E2E-02 | PEC signs up with expertise area; profile row stores it | chromium, firefox, webkit |  |
| TC-E2E-03 | an unverified user who logs in is held on the pending page | chromium, firefox, webkit |  |
| TC-E2E-04 | admin enables a pending account from the dashboard; DB and email updated | chromium, firefox, webkit |  |
| TC-E2E-05 | verified PI logs in, session survives reload, logout ends it | chromium, firefox, webkit | BUG-17 |
| TC-E2E-06 | admin disables an account; that user can no longer reach the dashboard | chromium, firefox, webkit |  |
| TC-E2E-07 | role-based landing: each role is routed to its own dashboard | chromium, firefox, webkit |  |

## End-to-end workflow: Critical proposal lifecycle

Spec: `e2e/tests/e2e/proposal-workflow.spec.ts` · Technique: UI (3 roles) + DB + audit + e-mail

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-E2E-10 | full lifecycle from submission to data access granted | chromium, firefox, webkit |  |
| TC-E2E-11 | coordinator rejects after a negative PEC review; final for the PI | chromium, firefox, webkit |  |
| TC-E2E-12 | PI can edit a SUBMITTED proposal before it is claimed (creates v2) | chromium, firefox, webkit |  |
| TC-E2E-13 | admin sees every proposal and its audit trail | chromium, firefox, webkit |  |

## Negative · unauthorized access: Route guards, URL tampering, session loss

Spec: `e2e/tests/ui/access-control.spec.ts` · Technique: UI, cookie manipulation (session data)

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-UA-01 | anonymous visit to /pi redirects to /login | chromium, firefox, webkit |  |
| TC-UA-01 | anonymous visit to /coordinator redirects to /login | chromium, firefox, webkit |  |
| TC-UA-01 | anonymous visit to /pec redirects to /login | chromium, firefox, webkit |  |
| TC-UA-01 | anonymous visit to /admin redirects to /login | chromium, firefox, webkit |  |
| TC-UA-02 | PI is sent to /unauthorized for other roles' areas | chromium, firefox, webkit |  |
| TC-UA-03 | Coordinator and PEC cannot open the PI area or admin | chromium, firefox, webkit |  |
| TC-UA-04 | a logged-in user opening /login is sent to their dashboard | chromium, firefox, webkit |  |
| TC-UA-05 | a PI cannot open another PI's proposal by editing the URL | chromium, firefox, webkit | BUG-04 |
| TC-UA-10 | editing the role inside the cookie does not unlock /admin | chromium, firefox, webkit |  |
| TC-UA-11 | replacing the cookie with garbage logs the user out | chromium, firefox, webkit |  |
| TC-UA-12 | session cookie removed mid-session: submitting a proposal fails safely | chromium, firefox, webkit |  |
| TC-UA-13 | after logout, Back does not reveal dashboard data | chromium, firefox, webkit |  |
| TC-UA-14 | a disabled account is locked out on its next page load | chromium, firefox, webkit |  |

## Cross-browser / edge: Engine-specific behaviour, viewport

Spec: `e2e/tests/ui/cross-browser.spec.ts` · Technique: UI

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-CB-01 | input typed right after the page becomes interactive is kept | chromium, firefox, webkit | BUG-16 |
| TC-CB-02 | layout: login form is usable at a mobile viewport | chromium, firefox, webkit |  |

## Negative · form validation: Client-side and server-side validation errors

Spec: `e2e/tests/ui/form-validation.spec.ts` · Technique: UI, request interception, DB

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-FV-01 | empty signup form shows required-field errors and sends nothing | chromium, firefox, webkit |  |
| TC-FV-02 | password "Ab1#" -> "Password must be at least 8 characters." | chromium, firefox, webkit |  |
| TC-FV-02 | password "lowercase1#" -> "Password must contain at least one uppercase letter." | chromium, firefox, webkit |  |
| TC-FV-02 | password "UPPERCASE1#" -> "Password must contain at least one lowercase letter." | chromium, firefox, webkit |  |
| TC-FV-02 | password "NoDigits##" -> "Password must contain at least one number." | chromium, firefox, webkit |  |
| TC-FV-02 | password "NoSpecial12" -> "Password must contain at least one special character." | chromium, firefox, webkit |  |
| TC-FV-03 | email without a proper domain is rejected in the form | chromium, firefox, webkit |  |
| TC-FV-04 | PEC role requires an expertise area | chromium, firefox, webkit |  |
| TC-FV-05 | duplicate email shows the server error and creates no second user | chromium, firefox, webkit |  |
| TC-FV-06 | stored XSS payload in a name is rendered as text on the admin dashboard | chromium, firefox, webkit |  |
| TC-FV-10 | invalid email format is caught before any request | chromium, firefox, webkit |  |
| TC-FV-11 | empty password shows "Password is required." | chromium, firefox, webkit |  |
| TC-FV-12 | wrong password shows an error and keeps the user on /login | chromium, firefox, webkit |  |
| TC-FV-20 | empty proposal form shows all four errors and creates nothing | chromium, firefox, webkit |  |
| TC-FV-21 | team lead and team details entered in the form are persisted | chromium, firefox, webkit | BUG-12 |

## Negative · network failures: Aborted/failed/slow requests, offline, JS not loaded

Spec: `e2e/tests/ui/network-failures.spec.ts` · Technique: UI + page.route()/setOffline()

| ID | Test case (expected behaviour) | Runs in | Bug |
|---|---|---|---|
| TC-NF-01 | login while the auth service is unreachable shows an error | chromium, firefox, webkit |  |
| TC-NF-02 | login answered with HTTP 500 shows an error | chromium, firefox, webkit |  |
| TC-NF-03 | signup with the network down creates no account and shows an error | chromium, firefox, webkit |  |
| TC-NF-04 | proposal submit fails (connection reset): error shown, input kept, nothing stored | chromium, firefox, webkit |  |
| TC-NF-05 | slow network: double-clicking Submit creates exactly one proposal | chromium, firefox, webkit |  |
| TC-NF-06 | dashboard data request fails with 503: page still renders, no crash | chromium, firefox, webkit |  |
| TC-NF-07 | claim fails with 503: error shown, proposal stays unclaimed | chromium, firefox, webkit |  |
| TC-NF-08 | PEC goes offline while reviewing; the review is not lost and can be retried | chromium, firefox, webkit |  |
| TC-NF-09 | session check unreachable on a protected page fails closed (to /login) | chromium, firefox, webkit |  |
| TC-NF-11 | JS bundle not loaded yet: submitting login must not leak credentials into the URL | chromium, firefox, webkit | BUG-03 |
| TC-NF-10 | notification service down does not break the dashboard | chromium, firefox, webkit |  |

