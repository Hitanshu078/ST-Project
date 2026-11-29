// Generates the test-case catalogue (docs/test-cases.md) from Playwright's JSON report.
// Usage: node scripts/test-cases.mjs reports/results.json > ../docs/test-cases.md
import { readFileSync } from 'node:fs'

const report = JSON.parse(readFileSync(process.argv[2] ?? 'reports/results.json', 'utf8'))
const META = {
  'e2e/auth-registration.spec.ts': ['End-to-end workflow', 'UI + DB + e-mail assertions', 'Registration, admin verification, login/logout'],
  'e2e/proposal-workflow.spec.ts': ['End-to-end workflow', 'UI (3 roles) + DB + audit + e-mail', 'Critical proposal lifecycle'],
  'ui/form-validation.spec.ts': ['Negative · form validation', 'UI, request interception, DB', 'Client-side and server-side validation errors'],
  'ui/access-control.spec.ts': ['Negative · unauthorized access', 'UI, cookie manipulation (session data)', 'Route guards, URL tampering, session loss'],
  'ui/network-failures.spec.ts': ['Negative · network failures', 'UI + page.route()/setOffline()', 'Aborted/failed/slow requests, offline, JS not loaded'],
  'ui/cross-browser.spec.ts': ['Cross-browser / edge', 'UI', 'Engine-specific behaviour, viewport'],
  'bypass/input-validation.spec.ts': ['Bypass testing', 'Direct HTTP (UI skipped)', 'Violating client-side input constraints'],
  'bypass/authorization.spec.ts': ['Bypass testing', 'Direct HTTP (UI skipped)', 'Violating client-side access/workflow constraints, IDOR'],
  'bypass/session-tampering.spec.ts': ['Bypass testing (session data)', 'Direct HTTP with edited/forged JWT', 'Tampering with client-held session data'],
}

const cases = new Map()
function walk(suite, file, describe = []) {
  const f = (suite.file ?? file).replace(/\\/g, '/')
  const path = suite.title && suite.title !== f && !suite.title.endsWith('.ts') ? [...describe, suite.title] : describe
  for (const spec of suite.specs ?? []) {
    const c = cases.get(spec.title) ?? { title: spec.title, file: f, group: path.join(' › '), projects: new Set(), bugs: new Set() }
    for (const t of spec.tests) {
      c.projects.add(t.projectName)
      for (const a of t.annotations ?? []) if (a.type === 'bug') c.bugs.add(a.description)
    }
    cases.set(spec.title, c)
  }
  for (const s of suite.suites ?? []) walk(s, f, path)
}
for (const s of report.suites) walk(s, s.file)

const out = ['# Test cases', '',
  'Generated from the Playwright report (`e2e/scripts/test-cases.mjs`). Each row is one test case;',
  'UI test cases run in Chromium, Firefox and WebKit, bypass test cases run once (`api`).',
  'Expected results are the assertions in the named spec file; the "Bug" column links to',
  '[bug-reports.md](bug-reports.md) where a test exposes a defect.', '']
const byFile = new Map()
for (const c of cases.values()) byFile.set(c.file, [...(byFile.get(c.file) ?? []), c])
let total = 0
for (const [file, list] of byFile) {
  const [category, technique, scope] = META[file] ?? ['', '', '']
  out.push(`## ${category}: ${scope}`, '', `Spec: \`e2e/tests/${file}\` · Technique: ${technique}`, '',
    '| ID | Test case (expected behaviour) | Runs in | Bug |', '|---|---|---|---|')
  for (const c of list) {
    const m = c.title.match(/^(TC-[A-Z0-9]+-\d+)\s+(.*)$/)
    const id = m ? m[1] : ''
    const text = m ? m[2] : c.title
    out.push(`| ${id} | ${text.replace(/\|/g, '\\|')} | ${[...c.projects].join(', ')} | ${[...c.bugs].join(', ')} |`)
    total++
  }
  out.push('')
}
out.splice(7, 0, `**${total} test cases** in ${byFile.size} spec files.`, '')
console.log(out.join('\n'))
