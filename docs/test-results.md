# Test execution summary

Run started: 2026-11-29T08:14:11.846Z  ·  wall time: 593 s

**206 test executions · 183 passed · 23 failed · 0 flaky · pass rate 88.8%**

Every failing execution is caused by a documented defect (15 distinct bugs: BUG-01, BUG-03, BUG-04, BUG-05, BUG-06, BUG-07, BUG-08, BUG-09, BUG-10, BUG-11, BUG-12, BUG-13, BUG-14, BUG-16, BUG-17); see [bug-reports.md](bug-reports.md). No failure is caused by the test environment.

## By browser / project

| Project | Total | Passed | Failed | Pass rate |
|---|---:|---:|---:|---:|
| api | 50 | 38 | 12 | 76.0% |
| chromium | 52 | 49 | 3 | 94.2% |
| firefox | 52 | 48 | 4 | 92.3% |
| webkit | 52 | 48 | 4 | 92.3% |

## By test suite

| Suite | Executions | Passed | Failed | Pass rate |
|---|---:|---:|---:|---:|
| `bypass/authorization.spec.ts` | 20 | 15 | 5 | 75.0% |
| `bypass/input-validation.spec.ts` | 21 | 16 | 5 | 76.2% |
| `bypass/session-tampering.spec.ts` | 9 | 7 | 2 | 77.8% |
| `e2e/auth-registration.spec.ts` | 21 | 20 | 1 | 95.2% |
| `e2e/proposal-workflow.spec.ts` | 12 | 12 | 0 | 100.0% |
| `ui/access-control.spec.ts` | 39 | 36 | 3 | 92.3% |
| `ui/cross-browser.spec.ts` | 6 | 5 | 1 | 83.3% |
| `ui/form-validation.spec.ts` | 45 | 42 | 3 | 93.3% |
| `ui/network-failures.spec.ts` | 33 | 30 | 3 | 90.9% |

## Every test case

| Test case | api | chromium | firefox | webkit | Bug |
|---|:-:|:-:|:-:|:-:|---|
| TC-AZ-01 every protected endpoint refuses requests without a session | ✅ |  |  |  |  |
| TC-AZ-02 PI cannot call other roles' endpoints | ✅ |  |  |  |  |
| TC-AZ-02 COORDINATOR cannot call other roles' endpoints | ✅ |  |  |  |  |
| TC-AZ-02 PEC cannot call other roles' endpoints | ✅ |  |  |  |  |
| TC-AZ-03 a disabled account cannot keep using an already-issued session | ✅ |  |  |  |  |
| TC-AZ-04 admin cannot disable another admin account | ✅ |  |  |  |  |
| TC-AZ-10 a PI cannot read another PI's proposal details | ❌ |  |  |  | BUG-04 |
| TC-AZ-11 a PI cannot read another PI's version history | ❌ |  |  |  | BUG-04 |
| TC-AZ-12 a PI cannot resubmit (overwrite) another PI's proposal | ❌ |  |  |  | BUG-09 |
| TC-AZ-13 a PI cannot upload a DTA for another PI's approved proposal | ❌ |  |  |  | BUG-13 |
| TC-AZ-14 a coordinator cannot decide on a proposal claimed by another coordinator | ✅ |  |  |  |  |
| TC-AZ-15 a PEC member who is not assigned cannot submit a review | ❌ |  |  |  | BUG-08 |
| TC-AZ-16 users cannot read someone else's notifications | ✅ |  |  |  |  |
| TC-AZ-17 a normal user cannot make the platform send arbitrary emails | ✅ |  |  |  |  |
| TC-AZ-20 coordinator cannot approve/reject before PEC review | ✅ |  |  |  |  |
| TC-AZ-21 coordinator cannot decide while PEC review is still open | ✅ |  |  |  |  |
| TC-AZ-22 PI cannot upload a DTA before the proposal is approved | ✅ |  |  |  |  |
| TC-AZ-23 coordinator cannot grant data access before the DTA is signed | ✅ |  |  |  |  |
| TC-AZ-24 PI cannot resubmit while the proposal is under active review | ✅ |  |  |  |  |
| TC-AZ-25 a PEC member cannot review the same version twice | ✅ |  |  |  |  |
| TC-BP-01 weak password without upper/digit/special is rejected by the server | ❌ |  |  |  | BUG-05 |
| TC-BP-02 password shorter than 8 characters is rejected | ✅ |  |  |  |  |
| TC-BP-03 name shorter than 2 characters is rejected | ✅ |  |  |  |  |
| TC-BP-04 blank / whitespace-only name is rejected | ✅ |  |  |  |  |
| TC-BP-05 malformed email is rejected | ✅ |  |  |  |  |
| TC-BP-06 email without a domain dot (user@localhost) is rejected like the UI does | ❌ |  |  |  | BUG-06 |
| TC-BP-07 missing role is rejected | ✅ |  |  |  |  |
| TC-BP-08 unknown role value is rejected with 4xx (not 5xx) | ✅ |  |  |  |  |
| TC-BP-09 PEC signup without expertise area is rejected and leaves no partial user | ✅ |  |  |  |  |
| TC-BP-10 self-registration as ADMIN must not yield an active admin session | ❌ |  |  |  | BUG-01 |
| TC-BP-11 duplicate email with different letter case is rejected | ✅ |  |  |  |  |
| TC-BP-12 SQL-injection style input is treated as data | ✅ |  |  |  |  |
| TC-BP-13 malformed JSON body gives 400, not 500 | ✅ |  |  |  |  |
| TC-BP-20 blank title or abstract is rejected | ✅ |  |  |  |  |
| TC-BP-21 one-character title (UI requires 2) is rejected by the server | ❌ |  |  |  | BUG-07 |
| TC-BP-22 very large title (100 KB) is handled without a server error | ✅ |  |  |  |  |
| TC-BP-23 extra hidden fields cannot set owner or status (mass assignment) | ✅ |  |  |  |  |
| TC-BP-24 non-JSON content type is rejected with 4xx | ❌ |  |  |  | BUG-14 |
| TC-BP-25 PEC review with an invalid decision value is rejected with 4xx | ✅ |  |  |  |  |
| TC-BP-26 claiming a non-existent / malformed proposal id gives 4xx | ✅ |  |  |  |  |
| TC-BP-27 DTA upload rejects a non-PDF file | ✅ |  |  |  |  |
| TC-ST-01 token payload edited to role=ADMIN (signature kept) is rejected | ✅ |  |  |  |  |
| TC-ST-02 token payload edited to another user id is rejected | ✅ |  |  |  |  |
| TC-ST-03 token signed with an attacker-generated RSA key is rejected | ✅ |  |  |  |  |
| TC-ST-04 unsigned "alg: none" token is rejected | ✅ |  |  |  |  |
| TC-ST-05 garbage token gives 401/403, never 500 | ✅ |  |  |  |  |
| TC-ST-06 token claims cannot widen privileges for /auth/me either | ✅ |  |  |  |  |
| TC-ST-07 a token captured before logout stops working after logout | ❌ |  |  |  | BUG-10 |
| TC-ST-08 session cookie is HttpOnly and SameSite-protected | ❌ |  |  |  | BUG-11 |
| TC-ST-09 wrong password and unknown user give the same generic error | ✅ |  |  |  |  |
| TC-E2E-01 PI signs up; account is stored as pending in the DB |  | ✅ | ✅ | ✅ |  |
| TC-E2E-02 PEC signs up with expertise area; profile row stores it |  | ✅ | ✅ | ✅ |  |
| TC-E2E-03 an unverified user who logs in is held on the pending page |  | ✅ | ✅ | ✅ |  |
| TC-E2E-04 admin enables a pending account from the dashboard; DB and email updated |  | ✅ | ✅ | ✅ |  |
| TC-E2E-05 verified PI logs in, session survives reload, logout ends it |  | ✅ | ❌ | ✅ | BUG-17 |
| TC-E2E-06 admin disables an account; that user can no longer reach the dashboard |  | ✅ | ✅ | ✅ |  |
| TC-E2E-07 role-based landing: each role is routed to its own dashboard |  | ✅ | ✅ | ✅ |  |
| TC-E2E-10 full lifecycle from submission to data access granted |  | ✅ | ✅ | ✅ |  |
| TC-E2E-11 coordinator rejects after a negative PEC review; final for the PI |  | ✅ | ✅ | ✅ |  |
| TC-E2E-12 PI can edit a SUBMITTED proposal before it is claimed (creates v2) |  | ✅ | ✅ | ✅ |  |
| TC-E2E-13 admin sees every proposal and its audit trail |  | ✅ | ✅ | ✅ |  |
| TC-UA-01 anonymous visit to /pi redirects to /login |  | ✅ | ✅ | ✅ |  |
| TC-UA-01 anonymous visit to /coordinator redirects to /login |  | ✅ | ✅ | ✅ |  |
| TC-UA-01 anonymous visit to /pec redirects to /login |  | ✅ | ✅ | ✅ |  |
| TC-UA-01 anonymous visit to /admin redirects to /login |  | ✅ | ✅ | ✅ |  |
| TC-UA-02 PI is sent to /unauthorized for other roles' areas |  | ✅ | ✅ | ✅ |  |
| TC-UA-03 Coordinator and PEC cannot open the PI area or admin |  | ✅ | ✅ | ✅ |  |
| TC-UA-04 a logged-in user opening /login is sent to their dashboard |  | ✅ | ✅ | ✅ |  |
| TC-UA-05 a PI cannot open another PI's proposal by editing the URL |  | ❌ | ❌ | ❌ | BUG-04 |
| TC-UA-10 editing the role inside the cookie does not unlock /admin |  | ✅ | ✅ | ✅ |  |
| TC-UA-11 replacing the cookie with garbage logs the user out |  | ✅ | ✅ | ✅ |  |
| TC-UA-12 session cookie removed mid-session: submitting a proposal fails safely |  | ✅ | ✅ | ✅ |  |
| TC-UA-13 after logout, Back does not reveal dashboard data |  | ✅ | ✅ | ✅ |  |
| TC-UA-14 a disabled account is locked out on its next page load |  | ✅ | ✅ | ✅ |  |
| TC-CB-01 input typed right after the page becomes interactive is kept |  | ✅ | ✅ | ❌ | BUG-16 |
| TC-CB-02 layout: login form is usable at a mobile viewport |  | ✅ | ✅ | ✅ |  |
| TC-FV-01 empty signup form shows required-field errors and sends nothing |  | ✅ | ✅ | ✅ |  |
| TC-FV-02 password "Ab1#" -> "Password must be at least 8 characters." |  | ✅ | ✅ | ✅ |  |
| TC-FV-02 password "lowercase1#" -> "Password must contain at least one uppercase letter." |  | ✅ | ✅ | ✅ |  |
| TC-FV-02 password "UPPERCASE1#" -> "Password must contain at least one lowercase letter." |  | ✅ | ✅ | ✅ |  |
| TC-FV-02 password "NoDigits##" -> "Password must contain at least one number." |  | ✅ | ✅ | ✅ |  |
| TC-FV-02 password "NoSpecial12" -> "Password must contain at least one special character." |  | ✅ | ✅ | ✅ |  |
| TC-FV-03 email without a proper domain is rejected in the form |  | ✅ | ✅ | ✅ |  |
| TC-FV-04 PEC role requires an expertise area |  | ✅ | ✅ | ✅ |  |
| TC-FV-05 duplicate email shows the server error and creates no second user |  | ✅ | ✅ | ✅ |  |
| TC-FV-06 stored XSS payload in a name is rendered as text on the admin dashboard |  | ✅ | ✅ | ✅ |  |
| TC-FV-10 invalid email format is caught before any request |  | ✅ | ✅ | ✅ |  |
| TC-FV-11 empty password shows "Password is required." |  | ✅ | ✅ | ✅ |  |
| TC-FV-12 wrong password shows an error and keeps the user on /login |  | ✅ | ✅ | ✅ |  |
| TC-FV-20 empty proposal form shows all four errors and creates nothing |  | ✅ | ✅ | ✅ |  |
| TC-FV-21 team lead and team details entered in the form are persisted |  | ❌ | ❌ | ❌ | BUG-12 |
| TC-NF-01 login while the auth service is unreachable shows an error |  | ✅ | ✅ | ✅ |  |
| TC-NF-02 login answered with HTTP 500 shows an error |  | ✅ | ✅ | ✅ |  |
| TC-NF-03 signup with the network down creates no account and shows an error |  | ✅ | ✅ | ✅ |  |
| TC-NF-04 proposal submit fails (connection reset): error shown, input kept, nothing stored |  | ✅ | ✅ | ✅ |  |
| TC-NF-05 slow network: double-clicking Submit creates exactly one proposal |  | ✅ | ✅ | ✅ |  |
| TC-NF-06 dashboard data request fails with 503: page still renders, no crash |  | ✅ | ✅ | ✅ |  |
| TC-NF-07 claim fails with 503: error shown, proposal stays unclaimed |  | ✅ | ✅ | ✅ |  |
| TC-NF-08 PEC goes offline while reviewing; the review is not lost and can be retried |  | ✅ | ✅ | ✅ |  |
| TC-NF-09 session check unreachable on a protected page fails closed (to /login) |  | ✅ | ✅ | ✅ |  |
| TC-NF-11 JS bundle not loaded yet: submitting login must not leak credentials into the URL |  | ❌ | ❌ | ❌ | BUG-03 |
| TC-NF-10 notification service down does not break the dashboard |  | ✅ | ✅ | ✅ |  |

## Failures

| Project | Test case | Bug | First error line |
|---|---|---|---|
| api | TC-AZ-10 a PI cannot read another PI's proposal details | BUG-04 | Error: other PI must not read it |
| api | TC-AZ-11 a PI cannot read another PI's version history | BUG-04 | Error: expect(received).toContain(expected) // indexOf |
| api | TC-AZ-12 a PI cannot resubmit (overwrite) another PI's proposal | BUG-09 | Error: expect(received).toContain(expected) // indexOf |
| api | TC-AZ-13 a PI cannot upload a DTA for another PI's approved proposal | BUG-13 | Error: expect(received).toContain(expected) // indexOf |
| api | TC-AZ-15 a PEC member who is not assigned cannot submit a review | BUG-08 | Error: expect(received).toContain(expected) // indexOf |
| api | TC-BP-01 weak password without upper/digit/special is rejected by the server | BUG-05 | Error: server must enforce the password policy the UI advertises |
| api | TC-BP-06 email without a domain dot (user@localhost) is rejected like the UI does | BUG-06 | Error: expect(received).toBe(expected) // Object.is equality |
| api | TC-BP-10 self-registration as ADMIN must not yield an active admin session | BUG-01 | Error: new admin must not be auto-enabled |
| api | TC-BP-21 one-character title (UI requires 2) is rejected by the server | BUG-07 | Error: expect(received).toBe(expected) // Object.is equality |
| api | TC-BP-24 non-JSON content type is rejected with 4xx | BUG-14 | Error: expect(received).toBeLessThan(expected) |
| api | TC-ST-07 a token captured before logout stops working after logout | BUG-10 | Error: logout should invalidate the session server-side |
| api | TC-ST-08 session cookie is HttpOnly and SameSite-protected | BUG-11 | Error: SameSite attribute protects against CSRF |
| firefox | TC-E2E-05 verified PI logs in, session survives reload, logout ends it | BUG-17 | Error: expect(received).toBeUndefined() |
| chromium | TC-UA-05 a PI cannot open another PI's proposal by editing the URL | BUG-04 | Error: expect(locator).toHaveCount(expected) failed |
| firefox | TC-UA-05 a PI cannot open another PI's proposal by editing the URL | BUG-04 | Error: expect(locator).toHaveCount(expected) failed |
| webkit | TC-UA-05 a PI cannot open another PI's proposal by editing the URL | BUG-04 | Error: expect(locator).toHaveCount(expected) failed |
| webkit | TC-CB-01 input typed right after the page becomes interactive is kept | BUG-16 | Error: expect(locator).toHaveValue(expected) failed |
| chromium | TC-FV-21 team lead and team details entered in the form are persisted | BUG-12 | Error: team lead should be stored somewhere with the proposal |
| firefox | TC-FV-21 team lead and team details entered in the form are persisted | BUG-12 | Error: team lead should be stored somewhere with the proposal |
| webkit | TC-FV-21 team lead and team details entered in the form are persisted | BUG-12 | Error: team lead should be stored somewhere with the proposal |
| chromium | TC-NF-11 JS bundle not loaded yet: submitting login must not leak credentials into the URL | BUG-03 | Error: password must never appear in a URL (address bar, history, server logs) |
| firefox | TC-NF-11 JS bundle not loaded yet: submitting login must not leak credentials into the URL | BUG-03 | Error: password must never appear in a URL (address bar, history, server logs) |
| webkit | TC-NF-11 JS bundle not loaded yet: submitting login must not leak credentials into the URL | BUG-03 | Error: password must never appear in a URL (address bar, history, server logs) |
