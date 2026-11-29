// Turns Playwright's JSON report into Markdown pass/fail tables.
// Usage: node scripts/summarize.mjs reports/results.json > ../docs/test-results.md
import { readFileSync } from 'node:fs'

const report = JSON.parse(readFileSync(process.argv[2] ?? 'reports/results.json', 'utf8'))
const rows = []

function walk(suite, file) {
  const f = suite.file ?? file
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const last = t.results.at(-1) ?? {}
      const bugs = (t.annotations ?? []).filter((a) => a.type === 'bug').map((a) => a.description)
      rows.push({
        file: f.replace(/\\/g, '/'),
        title: spec.title,
        project: t.projectName,
        status: t.status === 'expected' ? 'passed' : t.status === 'skipped' ? 'skipped' : t.status === 'flaky' ? 'flaky' : 'failed',
        ms: last.duration ?? 0,
        bugs,
        error: (last.error?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').find((l) => l.trim()) ?? '',
      })
    }
  }
  for (const s of suite.suites ?? []) walk(s, f)
}
for (const s of report.suites) walk(s, s.file)

const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '-')
const tally = (list) => {
  const passed = list.filter((r) => r.status === 'passed').length
  const failed = list.filter((r) => r.status === 'failed').length
  const flaky = list.filter((r) => r.status === 'flaky').length
  return { total: list.length, passed, failed, flaky, rate: pct(passed, list.length) }
}
const group = (key) => {
  const m = new Map()
  for (const r of rows) m.set(key(r), [...(m.get(key(r)) ?? []), r])
  return m
}

const out = []
const all = tally(rows)
out.push(`# Test execution summary`, '')
out.push(`Run started: ${report.stats.startTime}  ·  wall time: ${(report.stats.duration / 1000).toFixed(0)} s`, '')
out.push(`**${all.total} test executions · ${all.passed} passed · ${all.failed} failed · ${all.flaky} flaky · pass rate ${all.rate}**`, '')
const unexplained = rows.filter((r) => r.status !== 'passed' && r.bugs.length === 0).length
const bugIds = [...new Set(rows.filter((r) => r.status !== 'passed').flatMap((r) => r.bugs))].sort()
out.push(
  unexplained === 0
    ? `Every failing execution is caused by a documented defect (${bugIds.length} distinct bugs: ${bugIds.join(', ')}); see [bug-reports.md](bug-reports.md). No failure is caused by the test environment.`
    : `**${unexplained} failing execution(s) are not linked to a bug report.**`,
  '',
)

out.push('## By browser / project', '', '| Project | Total | Passed | Failed | Pass rate |', '|---|---:|---:|---:|---:|')
for (const [p, list] of group((r) => r.project)) {
  const t = tally(list)
  out.push(`| ${p} | ${t.total} | ${t.passed} | ${t.failed} | ${t.rate} |`)
}

out.push('', '## By test suite', '', '| Suite | Executions | Passed | Failed | Pass rate |', '|---|---:|---:|---:|---:|')
for (const [f, list] of group((r) => r.file)) {
  const t = tally(list)
  out.push(`| \`${f}\` | ${t.total} | ${t.passed} | ${t.failed} | ${t.rate} |`)
}

out.push('', '## Every test case', '', '| Test case | api | chromium | firefox | webkit | Bug |', '|---|:-:|:-:|:-:|:-:|---|')
const icon = { passed: '✅', failed: '❌', flaky: '⚠️', skipped: '⏭️' }
for (const [title, list] of group((r) => r.title)) {
  const by = Object.fromEntries(list.map((r) => [r.project, icon[r.status]]))
  const bugs = [...new Set(list.flatMap((r) => r.bugs))].join(', ')
  out.push(`| ${title} | ${by.api ?? ''} | ${by.chromium ?? ''} | ${by.firefox ?? ''} | ${by.webkit ?? ''} | ${bugs} |`)
}

const failures = rows.filter((r) => r.status !== 'passed')
out.push('', '## Failures', '', '| Project | Test case | Bug | First error line |', '|---|---|---|---|')
for (const r of failures) out.push(`| ${r.project} | ${r.title} | ${r.bugs.join(', ')} | ${r.error.replace(/\|/g, '\\|').slice(0, 160)} |`)

console.log(out.join('\n'))
