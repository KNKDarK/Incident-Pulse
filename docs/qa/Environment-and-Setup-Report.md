# Environment & Setup Report

## 1) Environment (from Problems Report / test session)
- OS: Windows
- IDE: Visual Studio Code 1.151.1
- Shell: PowerShell 5.1
- Code0 extension: frigga.code0-2.3.5
- Project under test: IncidentPulse (local clone)
- Public GitHub repo tested: https://github.com/KNKDarK/Incident-Pulse
- Test date: 2026-12-21

## 2) Repo/setup inputs reviewed
- Root README: `README.md` (setup, run, API, verification)
- Backend env template: `server/.env.example`
- Backend package manifest: `server/package.json`
- Frontend package manifest: `client/package.json`

## 3) Setup steps (per README)
### Backend
```powershell
cd server
npm install
Copy-Item .env.example .env
# set MONGO_URI in server/.env
npm run dev
```

### Frontend
```powershell
cd client
npm install
npm run dev
```

### Optional seed (destructive)
```powershell
cd server
npm run seed
```
Warning from README: seed deletes all existing incident documents in the configured database.

## 4) Verification executed
Commands run during this QA pass:
```powershell
cd server; npm test
cd client; npm test -- --run
```

Results:
- Server tests: **PASS** (12/12). Includes health, filters/stats, create/import/update/timeline/delete, malformed JSON/invalid ID handling, webhook ingest.
- Client tests: **PASS** (18/18, 5 test files). Includes dashboard rendering/filtering, create modal, detail actions, developer tools import/bug-report link, dataset import parser.

## 5) Environment/setup observations
- The app requires a reachable MongoDB `MONGO_URI` for runtime use; automated backend tests use in-memory MongoDB and do not require Atlas.
- `server/.env` exists locally but was not opened/exposed; `.env.example` confirms expected keys (`MONGO_URI`, `PORT`, `CLIENT_ORIGIN`).
- Vite client defaults to API `http://localhost:5000/api`; server defaults to port 5000 and CORS origin `http://localhost:5173`.
- No live end-to-end browser session against a running MongoDB-backed app was recorded in this pass; UI behavior evidence is based on source inspection + component tests + Problems Report observations.

## 6) Evidence
- Screenshots referenced by Problems Report: see `Evidence-Index.md` (place redacted images in `docs/qa/evidence/`).
- Test execution logs: captured in terminal during this session (server 12 pass, client 18 pass).
