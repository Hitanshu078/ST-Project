# Bug reports

Every defect below was reproduced against commit `9738071` of SEHRA (`main`) running in the
Docker test environment. "Evidence" names the automated test that exposes the defect; each
of those tests fails while the bug is present. Severity: **Critical** = data integrity or
privilege escalation an ordinary user can trigger; **High** = confidentiality breach or
broken core flow; **Medium** = security weakness or data loss with limited impact;
**Low** = inconsistency with little impact.

| ID | Title | Severity | Area | Evidence |
|---|---|---|---|---|
| BUG-01 | Anyone can self-register an active ADMIN account | Critical | auth-service | TC-BP-10 |
| BUG-09 | A PI can resubmit (overwrite) another PI's proposal | Critical | backend / PI | TC-AZ-12 |
| BUG-13 | A PI can upload a signed DTA for another PI's proposal | Critical | backend / PI | TC-AZ-13 |
| BUG-02 | Fresh install from `script.sql` cannot store any review or coordinator decision | High | DB schema | found during setup; worked around by `docker/02-schema-fix.sql` |
| BUG-04 | A PI can read any proposal and its version history by ID (IDOR) | High | backend / PI | TC-AZ-10, TC-AZ-11, TC-UA-05 |
| BUG-08 | A PEC member who is not assigned can submit a review | High | backend / PEC | TC-AZ-15 |
| BUG-17 | Logout does not log the user out in Firefox | High | frontend (`Header.tsx`) | TC-E2E-05 (Firefox) |
| BUG-03 | Login/signup submitted before hydration sends the password in the URL | Medium | frontend | TC-NF-11 (all browsers) |
| BUG-05 | Server does not enforce the password policy shown in the UI | Medium | auth-service | TC-BP-01 |
| BUG-10 | Logout does not invalidate the session token on the server | Medium | auth/backend | TC-ST-07 |
| BUG-12 | "Team Lead" and "Team Details" are collected but silently discarded | Medium | frontend / API | TC-FV-21 |
| BUG-11 | Session cookie lacks `SameSite` (and `Secure`) | Low | auth-service | TC-ST-08 |
| BUG-14 | Unsupported `Content-Type` returns HTTP 500 instead of 415 | Low | backend | TC-BP-24 |
| BUG-16 | In Safari/WebKit, input typed right after page load is discarded | Low | frontend | TC-CB-01 (WebKit) |
| BUG-06 | Server accepts e-mail addresses the UI rejects (`user@localhost`) | Low | auth-service | TC-BP-06 |
| BUG-07 | Server accepts a 1-character proposal title the UI rejects | Low | backend | TC-BP-21 |
| BUG-15 | "Revision requested" notification says the coordinator made a *final decision* | Low | backend | exploratory (see below) |

---

### BUG-01 · Anyone can self-register an active ADMIN account
**Severity:** Critical · **Component:** `auth-service` `AuthService.signup` / `isSignupAccessEnabled`, `frontend/src/auth/types.ts` (`ROLE_OPTIONS`)

**Steps**
1. Open `/signup` while logged out, or `POST /auth/signup` directly.
2. Pick Role = **Admin** (it's the first option in the dropdown) and submit any name, e-mail and password.

**Expected:** an admin account is never created from the public form, or at least it stays disabled until an existing admin approves it, like every other role.
**Actual:** `users.access_enabled = true`, a JWT cookie is issued straight away, and the browser lands on `/admin` with full rights to enable or disable every account and read all proposals and audit logs.
**Root cause:** `isSignupAccessEnabled(role)` returns `role == UserRole.ADMIN`; the UI offers `Admin` in `ROLE_OPTIONS`.
**Suggested fix:** remove `ADMIN` from public signup (create admins through a seed or migration), and enable no role automatically.

### BUG-09 · A PI can resubmit (overwrite) another PI's proposal
**Severity:** Critical · **Component:** `PIProposalController.resubmitProposal` → `PIProposalService`

**Steps:** PI A submits a proposal. PI B sends `POST /api/pi/resubmitProposal {"proposalId": <A's id>, "title":"Hijacked", "abstractText":"…"}` with their own session.
**Expected:** 403/404; no change.
**Actual:** 200 *"Proposal resubmitted successfully"*. A new version 2 titled "Hijacked" is created on A's proposal and the status becomes `RESUBMITTED` (checked in `proposal_versions`).
**Root cause:** the controller never passes the authenticated user to the service, and the service never compares `proposal.piId` with the caller (the team's own walkthrough lists "ownership checks for PI resubmission" as a to-do).

### BUG-13 · A PI can upload a signed DTA for another PI's proposal
**Severity:** Critical · **Component:** `PIProposalController.submitSignedDta` → `PIProposalService.submitSignedDta`

**Steps:** take A's proposal to `COORDINATOR_APPROVED`. PI B sends `POST /api/pi/dta/upload` (multipart, `proposalId` = A's id, any PDF).
**Expected:** 403/404.
**Actual:** 200 *"DTA submitted and signed successfully."*. A row is added to `proposal_dta` and A's proposal moves to `DTA_SIGNED`, so the coordinator is now asked to grant access based on a legal agreement uploaded by someone else.
**Root cause:** no ownership check (same pattern as BUG-09).

### BUG-02 · Fresh install from `script.sql` cannot store any review or coordinator decision
**Severity:** High · **Component:** `script.sql` vs `ProposalReviews` entity

**Steps:** create an empty DB from `script.sql`, start the backend (`ddl-auto=update`), claim a proposal and click *Request Revision* (or have a PEC member submit a review).
**Expected:** the decision is saved.
**Actual:** HTTP 400 `column "reviewer_role" is of type user_role but expression is of type character varying`. At startup Hibernate logs a failed `alter table proposal_reviews alter column reviewer_role set data type varchar(30)`, because the column's `CHECK` constraint blocks the conversion it performs on the other enum columns.
**Impact:** none of the steps after "claim" work on a new installation; only the team's hand-patched cloud DB works.
**Workaround in this repo:** `docker/02-schema-fix.sql` performs the conversion. **Fix:** change the column in `script.sql` to `VARCHAR(30)`, or map it with `@JdbcTypeCode(SqlTypes.NAMED_ENUM)`.

### BUG-04 · A PI can read any proposal and its version history by ID (IDOR)
**Severity:** High · **Component:** `PIProposalService.getProposalDetails`, `getVersionHistory`

**Steps:** PI B calls `GET /api/pi/getProposalDetails?proposalId=<A's id>` (or opens `/pi/<A's id>` in the browser).
**Expected:** 403/404 – these are confidential research protocols.
**Actual:** 200 with A's proposal content (title, abstract, status); `viewVersionHistory` returns every version. In the UI, B sees A's proposal page.
**Root cause:** both methods take only `proposalId`; the caller's identity is never used.

### BUG-08 · A PEC member who is not assigned can submit a review
**Severity:** High · **Component:** `PecReviewService.submitReview`

**Steps:** a coordinator assigns PEC member X. PEC member Y (not assigned) calls `POST /api/pec/submitReview` with the proposal id, `version: 1`, `decision: REJECT`.
**Expected:** 403.
**Actual:** 200. Y's REJECT review is stored in `proposal_reviews` (while `proposal_pec_assignments` has no row for Y), and the proposal moves to **`PEC_REVIEW_COMPLETED`** even though the assigned member X never reviewed it. The coordinator can now make the final decision, while their feedback panel (built from assignments only) shows X with no decision and never shows Y's review.
**Root cause:** the service only checks that the proposal exists and that this reviewer has no review yet; the completion check compares *all* PEC reviews on the version with the number of assignments.

### BUG-17 · Logout does not log the user out in Firefox
**Severity:** High · **Component:** `frontend/src/components/Header.tsx`, `auth/context.tsx` `logout()` · **Browsers:** Firefox (Chromium and WebKit unaffected)

**Steps:** in Firefox, log in as any user, click **Logout**, then open `/pi` (or press Back).
**Expected:** the session ends; `/pi` redirects to `/login`.
**Actual:** the browser shows `/login` for a moment, but the `jwt_token` cookie is still there and `/pi` opens the dashboard again. Anyone using the same computer afterwards is logged in as that user.
**Root cause:** the button's handler does `logout(); window.location.assign('/login')` without awaiting `logout()`. Firefox cancels the in-flight `POST /auth/logout` when the page navigates away (the request never reaches the server), so the `Set-Cookie: jwt_token=; Expires=1970…` that clears the cookie never arrives. Chromium and WebKit happen to finish the request first.
**Fix:** `await logout()` before navigating (or use `navigator.sendBeacon`/`keepalive: true`), and/or clear the session cookie with a server-side redirect.

### BUG-03 · Login/signup submitted before hydration sends the password in the URL
**Severity:** Medium · **Component:** `frontend/src/routes/login/index.tsx`, `signup/index.tsx`

**Steps:** open `/login` on a slow connection (or with the JS bundle failing to load), type credentials and press *Sign in* before React hydrates. TC-NF-11 reproduces it with JavaScript disabled, and it happens in Chromium, Firefox and WebKit.
**Expected:** nothing is sent, or a POST is.
**Actual:** the server-rendered `<form>` has no `method`/`action`, so the browser does a native **GET** to `/login?email=…&password=…`. The password ends up in the address bar, browser history, proxy and server access logs. It was first seen when the automated tests clicked too early.
**Fix:** `method="post"` with an `action` that the server rejects, or render the submit button `disabled` until hydration.

### BUG-05 · Server does not enforce the password policy shown in the UI
**Severity:** Medium · **Steps:** `POST /auth/signup` with `"password":"password"`. **Expected:** 400 (the UI requires upper, lower, digit and special character). **Actual:** 201, account created. **Root cause:** `SignupRequestDTO` only has `@Size(min = 8)`.

### BUG-10 · Logout does not invalidate the session token on the server
**Severity:** Medium · **Steps:** log in, copy the `jwt_token` cookie value, `POST /auth/logout`, then call `GET /api/pi/viewProposals` with the copied token. **Expected:** 401. **Actual:** 200 until the JWT expires (`jwt.expiration-ms`; 4 h in the test environment, 24 h in the README example), while the cookie itself has `Max-Age` 7 days. **Note:** stateless JWT design. A short expiry plus a deny-list (or a token version checked against `users`) would fix it. Disabling the account *does* cut access immediately (TC-AZ-03 passes).

### BUG-12 · "Team Lead" and "Team Details" are collected but silently discarded
**Severity:** Medium · **Steps:** submit a proposal through the UI with all four fields filled in. **Expected:** team information is stored with the proposal (the form marks it required). **Actual:** `-useNewProposal.ts` sends only `title` and `abstractText`. Team lead and team details are lost and appear nowhere (DB, coordinator view, PEC view).

### BUG-11 · Session cookie lacks `SameSite` (and `Secure`)
**Severity:** Low · `Set-Cookie: jwt_token=…; Max-Age=604800; Path=/; HttpOnly`, with no `SameSite` and `Secure=false` (a code comment says "set to true in production"). Without `SameSite`, older browsers send the cookie on cross-site POSTs (CSRF). Add `SameSite=Lax` (or `Strict`).

### BUG-14 · Unsupported `Content-Type` returns HTTP 500
**Severity:** Low · `POST /api/pi/uploadProposal` with `application/x-www-form-urlencoded` gives **500** (`HttpMediaTypeNotSupportedException` caught by the catch-all handler) instead of **415**. Clients and monitoring can't tell a client error from a server fault.

### BUG-16 · In Safari/WebKit, input typed right after page load is discarded
**Severity:** Low · **Browsers:** WebKit only · **Steps:** open `/login` in Safari/WebKit and type (or let a password manager autofill) within about 100–300 ms of the page becoming interactive. **Expected:** the text stays. **Actual:** the first field typed into is emptied; the user has to type it again, and autofilled credentials disappear. Measured: input made 0 ms or 100 ms after hydration is lost, input made at 300 ms or later is kept, and Chromium/Firefox keep it in every case. **Likely cause:** the form subtree is re-rendered once more after hydration in WebKit (e.g. by the auth-state initialisation), and the uncontrolled `react-hook-form` inputs lose their DOM value.

### BUG-06 · Server accepts e-mail addresses the UI rejects
**Severity:** Low · `POST /auth/signup` with `user@localhost` gives 201. The UI requires a dotted domain. Client and server rules are inconsistent.

### BUG-07 · Server accepts a 1-character proposal title the UI rejects
**Severity:** Low · `POST /api/pi/uploadProposal {"title":"X",…}` gives 201. The UI requires at least 2 characters.

### BUG-15 · Wrong notification text for revision requests
**Severity:** Low · Found while checking notifications in TC-E2E-10. When a coordinator *requests a revision*, the PI's in-app notification reads *"Coordinator has made final decision on your proposal titled …"* (`CoordinatorProposalService`, the same message for all three decisions). The PI is told the decision is final when they are actually expected to revise.

---

## Not a bug (checked and working)
* Role checks on every endpoint (TC-AZ-01/02), forged / edited / `alg:none` / garbage tokens (TC-ST-01…06), disabled accounts with live tokens (TC-AZ-03), coordinator-to-coordinator isolation (TC-AZ-14), workflow-skipping rules (TC-AZ-20…25), notification endpoints (TC-AZ-16/17), stored XSS rendering (TC-FV-06), mass assignment (TC-BP-23).
