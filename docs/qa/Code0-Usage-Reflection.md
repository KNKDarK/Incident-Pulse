# Code0 Usage Reflection (3–5 examples)

These examples reflect how Code0 was used during this IncidentPulse QA evaluation session. Each example includes what was asked/tested, the expected result, and what was independently verified.

| # | What I asked Code0 to do / tested | Expected result | What I independently verified |
|---|---|---|---|
| 1 | "Map this repo and identify the main API/UI flows for QA coverage." | Code0 should locate the real entry points (routes, controllers, React pages/components) and summarize how incidents are created, listed, updated, imported, and reported. | I confirmed the summary against source files: `server/src/routes/incidents.js`, `server/src/controllers/incidentController.js`, `client/src/App.jsx`, `client/src/components/DeveloperTools.jsx`, and `client/src/pages/IncidentDetail.jsx`. I also cross-checked endpoint behavior against `README.md`. |
| 2 | "Run the existing automated tests and report actual status." | Code0 should run the documented test commands and report pass/fail results without guessing. | I independently ran `npm test` in `server/` and `npm test -- --run` in `client/`. Result: server 12/12 passing, client 18/18 passing. I used the terminal output as evidence rather than assuming tests pass. |
| 3 | "Check the incident search API for risky input handling (e.g., regex metacharacters)." | Search should treat user input safely; malformed regex-like input should not crash the API. | I reproduced the issue with a probe query (`GET /api/incidents?q=[`) and observed a 500 "Regular expression is invalid" response. After applying a fix (escape regex input in `server/src/controllers/incidentController.js`), I rechecked the behavior and recorded it as BUG-004 / TC-026. |
| 4 | "Review dataset import validation and compare UI behavior with README claims." | Import should accept documented file types/columns and give clear errors; docs and UI should match. | I inspected `client/src/utils/datasetImport.js`, `client/src/components/DeveloperTools.jsx`, and `README.md`, then confirmed parser behavior with existing unit tests (`datasetImport.test.js`). I verified a docs/UI mismatch: picker allows `.xls` but parser accepts only CSV/XLSX (BUG-002), and error messaging is generic (BUG-003). |
| 5 | "Draft the QA deliverables (test cases, coverage matrix, bug reports) from confirmed evidence." | Deliverables should be complete, traceable, and clearly labeled (defect/usability/feature request) with no fabricated execution evidence. | I grounded test cases in actual source inspection and executed tests, marked unrun items as Blocked/Not executed where appropriate (e.g., npm audit), and separated reported Problems Report items (PROB-001/002/IMP-001) from newly verified findings (BUG-004). |

## Notes
- Replace or annotate any example if your actual Code0 prompt wording differed; the verification column is intentionally specific so reviewers can trace evidence.
- No secrets/credentials were included in this reflection.
