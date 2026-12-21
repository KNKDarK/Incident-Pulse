# Evidence Index

Place the 4 redacted screenshots referenced in the Problems Report into `docs/qa/evidence/` with the names below (or update this index to match actual filenames).

| Evidence ID | Expected filename | What it should show | Related items |
|---|---|---|---|
| EVID-001 | `evidence/01-dashboard.png` | Dashboard loaded with stats, filters, incident list, developer tools visible | TC-004, TC-006, TC-012 |
| EVID-002 | `evidence/02-import-error.png` | Dataset import failure / validation error state (redacted) | TC-020, BUG-002, BUG-003 |
| EVID-003 | `evidence/03-incident-detail.png` | Incident detail page showing timeline and postmortem/action items | TC-014, TC-018, TC-019, BUG-001 |
| EVID-004 | `evidence/04-api-or-console-error.png` | API/console error evidence relevant to reported problem (redacted) | BUG-001/002/003/004 as applicable |

## Notes
- Keep screenshots redacted (no secrets, tokens, private emails beyond the intended report address, or personal data).
- If recordings exist, add them as `evidence/05-*.mp4` and append rows here.
- Automated evidence (this pass): server tests 12/12 pass; client tests 18/18 pass.
