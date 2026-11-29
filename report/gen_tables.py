"""Generate LaTeX fragments for the report from Playwright's JSON results.

Usage (from report/):  python gen_tables.py ../e2e/reports/results.json
Writes generated/*.tex, which main.tex \\input's. Every number in the report comes from here.
"""
import json
import re
import sys
from collections import OrderedDict, defaultdict
from pathlib import Path

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "../e2e/reports/results.json")
OUT = Path(__file__).parent / "generated"
OUT.mkdir(exist_ok=True)

PROJECTS = ["api", "chromium", "firefox", "webkit"]
SUITES = OrderedDict([
    ("e2e/auth-registration.spec.ts", ("End-to-end", "Registration, verification \\& login")),
    ("e2e/proposal-workflow.spec.ts", ("End-to-end", "Proposal lifecycle")),
    ("ui/form-validation.spec.ts", ("UI negative", "Form validation")),
    ("ui/access-control.spec.ts", ("UI negative", "Unauthorized access \\& session data")),
    ("ui/network-failures.spec.ts", ("UI negative", "Network failures")),
    ("ui/cross-browser.spec.ts", ("UI edge", "Cross-browser")),
    ("bypass/input-validation.spec.ts", ("Bypass", "Input validation")),
    ("bypass/authorization.spec.ts", ("Bypass", "Access control, IDOR, workflow")),
    ("bypass/session-tampering.spec.ts", ("Bypass", "Session-token tampering")),
])


def tex(s: str) -> str:
    rep = {"\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_",
           "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
           "<": r"\textless{}", ">": r"\textgreater{}"}
    s = "".join(rep.get(c, c) for c in s)
    s = re.sub(r'"([^"]*)"', r"``\1''", s)
    return s.replace("->", r"$\rightarrow$")


report = json.loads(SRC.read_text(encoding="utf-8"))
rows = []


def walk(suite, file):
    f = (suite.get("file") or file).replace("\\", "/")
    for spec in suite.get("specs", []):
        for t in spec["tests"]:
            st = t["status"]
            status = {"expected": "passed", "skipped": "skipped", "flaky": "flaky"}.get(st, "failed")
            bugs = [a["description"] for a in t.get("annotations", []) if a.get("type") == "bug"]
            dur = (t["results"][-1].get("duration", 0) if t["results"] else 0)
            rows.append(dict(file=f, title=spec["title"], project=t["projectName"], status=status, bugs=bugs, ms=dur))
    for s in suite.get("suites", []):
        walk(s, f)


for s in report["suites"]:
    walk(s, s["file"])


def tally(lst):
    p = sum(r["status"] == "passed" for r in lst)
    f = sum(r["status"] == "failed" for r in lst)
    return len(lst), p, f, (100.0 * p / len(lst) if lst else 0.0)


# ---- headline macros -------------------------------------------------------------
total, passed, failed, rate = tally(rows)
cases = OrderedDict()
for r in rows:
    cases.setdefault(r["title"], []).append(r)
failing_bugs = sorted({b for r in rows if r["status"] != "passed" for b in r["bugs"]}, key=lambda b: int(b[4:]))
unexplained = sum(1 for r in rows if r["status"] != "passed" and not r["bugs"])
stats = report["stats"]
macros = {
    "NumExec": total, "NumPassed": passed, "NumFailed": failed, "PassRate": f"{rate:.1f}",
    "NumCases": len(cases), "NumSpecs": len({r['file'] for r in rows}),
    "NumFailingBugs": len(failing_bugs), "NumUnexplained": unexplained,
    "RunDuration": f"{stats['duration'] / 60000:.1f}", "RunStart": stats["startTime"][:16].replace("T", " "),
    "NumFlaky": sum(r["status"] == "flaky" for r in rows),
}
for p in PROJECTS:
    t, pa, fa, ra = tally([r for r in rows if r["project"] == p])
    key = p.capitalize()
    macros.update({f"Exec{key}": t, f"Pass{key}": pa, f"Fail{key}": fa, f"Rate{key}": f"{ra:.1f}"})
(OUT / "macros.tex").write_text("".join(f"\\newcommand{{\\{k}}}{{{v}}}\n" for k, v in macros.items()), encoding="utf-8")

# ---- per project table --------------------------------------------------------------
names = {"api": "API (bypass)", "chromium": "Chromium", "firefox": "Firefox", "webkit": "WebKit"}
lines = []
for p in PROJECTS:
    t, pa, fa, ra = tally([r for r in rows if r["project"] == p])
    lines.append(f"{names[p]} & {t} & {pa} & {fa} & \\ratebar{{{ra:.1f}}} \\\\")
lines.append("\\midrule")
lines.append(f"\\textbf{{Total}} & \\textbf{{{total}}} & \\textbf{{{passed}}} & \\textbf{{{failed}}} & \\ratebar{{{rate:.1f}}} \\\\")
(OUT / "by_project.tex").write_text("\n".join(lines), encoding="utf-8")

# ---- per suite table ----------------------------------------------------------------
lines = []
for f, (kind, label) in SUITES.items():
    lst = [r for r in rows if r["file"] == f]
    if not lst:
        continue
    t, pa, fa, ra = tally(lst)
    ncases = len({r["title"] for r in lst})
    lines.append(f"{kind} & {label} & {ncases} & {t} & {pa} & {fa} & \\ratebar{{{ra:.1f}}} \\\\")
(OUT / "by_suite.tex").write_text("\n".join(lines), encoding="utf-8")

# ---- chart coordinates ------------------------------------------------------------------
coords_p = " ".join(f"({names[p].split()[0]},{tally([r for r in rows if r['project']==p])[1]})" for p in PROJECTS)
coords_f = " ".join(f"({names[p].split()[0]},{tally([r for r in rows if r['project']==p])[2]})" for p in PROJECTS)
(OUT / "chart.tex").write_text(
    f"\\addplot+[fill=okgreen,draw=okgreen!80!black] coordinates {{{coords_p}}};\n"
    f"\\addplot+[fill=badred,draw=badred!80!black] coordinates {{{coords_f}}};\n", encoding="utf-8")

# ---- full test-case catalogue (longtable rows grouped by suite) -----------------------
ICON = {"passed": "\\cmark", "failed": "\\xmark", "flaky": "\\fmark", "skipped": "--"}
lines = []
for f, (kind, label) in SUITES.items():
    group = [(title, rs) for title, rs in cases.items() if rs[0]["file"] == f]
    if not group:
        continue
    lines.append(f"\\multicolumn{{7}}{{l}}{{\\suiterow{{{kind}: {label}}}{{\\texttt{{tests/{tex(f)}}}}}}} \\\\[2pt]")
    for title, rs in group:
        m = re.match(r"^(TC-[A-Z0-9]+-\d+)\s+(.*)$", title)
        tid, text = (m.group(1), m.group(2)) if m else ("", title)
        by = {r["project"]: ICON[r["status"]] for r in rs}
        bugs = sorted({b for r in rs for b in r["bugs"]}, key=lambda b: int(b[4:]))
        bugcell = ", ".join(f"\\bugref{{{b}}}" for b in bugs)
        cells = " & ".join(by.get(p, "\\na") for p in PROJECTS)
        lines.append(f"\\texttt{{{tid}}} & {tex(text)} & {cells} & {bugcell} \\\\")
    lines.append("\\addlinespace[4pt]")
(OUT / "testcases.tex").write_text("\n".join(lines), encoding="utf-8")

# ---- failures -> bug traceability --------------------------------------------------------
lines = []
fails = defaultdict(list)
for r in rows:
    if r["status"] != "passed":
        for b in r["bugs"] or ["(none)"]:
            fails[b].append(r)
for b in sorted(fails, key=lambda b: int(b[4:]) if b.startswith("BUG") else 999):
    rs = fails[b]
    ids = sorted({re.match(r"^(TC-[A-Z0-9]+-\d+)", r["title"]).group(1) for r in rs})
    projs = sorted({names[r["project"]].split()[0] for r in rs}, key=lambda x: ["API", "Chromium", "Firefox", "WebKit"].index(x))
    lines.append(f"\\bugref{{{b}}} & {', '.join(ids)} & {', '.join(projs)} & {len(rs)} \\\\")
(OUT / "traceability.tex").write_text("\n".join(lines), encoding="utf-8")

print(f"{total} executions, {passed} passed, {failed} failed, {len(cases)} cases, "
      f"{len(failing_bugs)} bugs behind failures, {unexplained} unexplained -> {OUT}")
