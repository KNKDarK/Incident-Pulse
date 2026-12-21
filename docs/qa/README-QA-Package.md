# QA Deliverable Package — IncidentPulse (Code0 evaluation)

**Project:** IncidentPulse  
**Public repo tested:** https://github.com/KNKDarK/Incident-Pulse  
**Prepared:** 2026-12-21  
**Tester environment (from Problems Report):** Windows, VS Code 1.151.1, PowerShell 5.1, frigga.code0-2.3.5

## Deliverables index

| # | Required deliverable | File | Format |
|---|---|---|---|
| 1 | Environment & setup report | `Environment-and-Setup-Report.md` | Doc (Markdown; export/print to PDF if needed) |
| 2 | Public GitHub repo link used for testing | This file + Environment report | Included |
| 3 | At least 25 meaningful test cases | `Test-Cases.csv` | Sheet (CSV; open in Excel/Google Sheets) |
| 4 | Scenario coverage matrix | `Scenario-Coverage-Matrix.csv` | Sheet (CSV) |
| 5 | Individual bug reports (defects/usability/feature requests) | `Bug-Reports.csv` | Sheet (CSV) |
| 6 | Screenshots / recordings as evidence | `Evidence-Index.md` + `evidence/` folder | Doc + image files |
| 7 | Code0 usage reflection (3–5 examples) | `Code0-Usage-Reflection.md` | Doc (Markdown) |

## Notes
- Test cases and bug reports are based on source inspection of the cloned repo, automated test runs (`npm test` in `server/` and `client/`), and the observed issues recorded in the Problems Report (PROB-001, PROB-002, IMP-001).
- The 4 redacted screenshots referenced by the Problems Report should be placed in `docs/qa/evidence/` using the names in `Evidence-Index.md`.
- A small code fix was applied during QA verification: `server/src/controllers/incidentController.js` now escapes user input in the incident search regex to prevent a 500 error on regex metacharacters (see BUG-004 / TC-025).
