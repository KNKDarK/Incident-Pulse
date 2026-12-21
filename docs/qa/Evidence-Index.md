# Evidence Index

Screenshots/evidence files are packaged in `docs/qa/evidence/` (copied from available workspace screenshots).

| Evidence ID | Filename | What it shows | Related items |
|---|---|---|---|
| EVID-001 | `evidence/01-dashboard.png` | Dashboard loaded with stats, filters, incident list, developer tools visible | TC-004, TC-006, TC-012 |
| EVID-002 | `evidence/02-problem-report-screenshot-1.png` | Problems Report / issue evidence screenshot (redacted) | BUG-001/002/003 (as applicable) |
| EVID-003 | `evidence/03-incident-detail.png` | Incident detail page showing timeline and postmortem/action items | TC-014, TC-018, TC-019, BUG-001 |
| EVID-004 | `evidence/04-problem-report-screenshot-2.png` | Problems Report / issue evidence screenshot (redacted) | BUG-001/002/003/004 (as applicable) |
| EVID-005 | `evidence/05-post-fix-search-regex.png` | Post-fix screenshot confirming BUG-004 search fix (`GET /api/incidents?q=[` no longer returns 500) | BUG-004, TC-026 |
| EVID-006 | `evidence/06-problem-report-screenshot-3.png` | Problems Report / issue evidence screenshot (redacted) | BUG-001/002/003 (as applicable) |
| EVID-007 | `evidence/07-pre-postfix-context.png` | Additional screenshot captured around fix/verification time (context) | BUG-004, TC-026 |

## Notes
- Keep screenshots redacted (no secrets, tokens, private emails beyond the intended report address, or personal data).
- Original source screenshots also remain in `docs/screenshots/` (workspace).
- Automated evidence (this pass): server tests 12/12 pass; client tests 18/18 pass (see `Test-Execution-Logs.csv`).
- If any of EVID-002/004/006 maps to a different specific problem, rename/remap in this table before submission.
