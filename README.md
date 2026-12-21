# IncidentPulse

IncidentPulse is a practical incident and postmortem tracker for DevOps teams. It provides one place to record service incidents, follow status changes and investigation notes, and capture root causes and follow-up actions so operational incidents can be reviewed and learned from.

## 1. Project Name and Purpose

**IncidentPulse** helps teams track an incident from initial report through investigation, monitoring, and resolution. A dashboard summarizes current incidents, while each incident has a timeline and a postmortem area for documenting what happened and what should be done next.

## 2. Core Features and User Workflows

### Features

- **Dashboard statistics:** Shows total incidents, open incidents, active P1 incidents, and status counts, aggregated by the API.
- **Search and filters:** Search incident titles, services, and owners; filter by status and severity. The API also supports an exact service filter.
- **Dataset import:** Developers can append incident records from CSV or Excel (`.xlsx`) files on the dashboard. Files require `title`, `service`, `description`, and `owner` columns; `severity` defaults to P3 and `status` defaults to Investigating. Imports are limited to 500 rows and 5 MB.
- **Bug reports:** The dashboard includes an email link to report issues to `knkssmk@gmail.com`.
- **Incident lifecycle:** Create and view incidents in the UI; the REST API supports create, read, partial update, and delete operations.
- **Validation:** Request bodies are validated with Zod before persistence; Mongoose schemas also enforce required fields, enums, defaults, and timestamps.
- **Timeline updates:** Add a message, author, and status to an incident timeline. Creating an incident adds an initial timeline entry.
- **Resolution time:** When an incident is resolved, the API records its resolution time and calculates `durationMinutes` from incident creation to resolution, rounded to minutes with a minimum of one minute.
- **Postmortems:** Record a root-cause summary and create or complete follow-up action items.
- **Alert webhook:** Accept an alert from monitoring tools through `POST /api/webhooks/alert` and create an incident automatically.

### User Workflows

1. **Report an incident:** Open the dashboard, click **New Incident**, fill in the required fields, and submit. The incident appears in the list with an initial timeline entry.
2. **Investigate an incident:** Use search, status, and severity filters to find an incident, open it, and post timeline updates as the status moves from Investigating to Identified, Monitoring, or Resolved.
3. **Resolve and review:** Set the status to Resolved, confirm the recorded resolution time (`MTTR`), write the root cause in the postmortem area, and add or complete follow-up action items.
4. **Import or ingest alerts:** Append a prepared CSV/Excel dataset from the dashboard import panel, or send an alert payload to the webhook endpoint with the shared secret header.

## 3. Tech Stack

| Technology | Use |
| --- | --- |
| MongoDB Atlas | MongoDB hosting; provide its connection string through `MONGO_URI`. |
| Express.js | REST API server. |
| React.js and Vite | Client interface and development/build tooling. |
| Node.js | JavaScript runtime for the API and tooling. |
| Mongoose | MongoDB models, schema validation, and queries. |
| Zod | Request validation for incident, update, and timeline payloads. |
| lucide-react | Icons in the client interface. |
| read-excel-file | Reads Excel (`.xlsx`) files for dataset import. |
| Vitest and Node.js test runner | Client and server test suites. |

## 4. Application Architecture

```text
Incident-Pulse/
├── client/
│   ├── public/favicon.svg
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── api/incidents.js
│       ├── components/Badges.jsx
│       ├── components/CreateIncidentModal.jsx
│       ├── components/CreateIncidentModal.test.jsx
│       ├── components/DeveloperTools.jsx
│       ├── components/DeveloperTools.test.jsx
│       ├── pages/IncidentDetail.jsx
│       ├── pages/IncidentDetail.test.jsx
│       ├── utils/datasetImport.js
│       ├── utils/datasetImport.test.js
│       ├── App.jsx
│       ├── App.test.jsx
│       ├── App.css
│       ├── index.css
│       ├── main.jsx
│       └── test/setup.js
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/incidentController.js
│   │   ├── controllers/webhookController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── middleware/validate.js
│   │   ├── models/Incident.js
│   │   ├── routes/incidents.js
│   │   ├── routes/webhooks.js
│   │   ├── app.js
│   │   └── seed.js
│   └── test/incidents.test.js
├── docs/screenshots/
│   ├── dashboard.png
│   └── incident-detail.png
├── .code0/tasks/
├── .gitignore
└── README.md
```

### Simple Request Flow

1. A React view (`App.jsx` or `IncidentDetail.jsx`) calls a helper in `client/src/api/incidents.js`.
2. The browser sends a JSON request to the Express API (for example, `GET /api/incidents` or `POST /api/incidents/:id/timeline`). CORS allows the client origin from `CLIENT_ORIGIN`.
3. Express matches the route in `server/src/routes/incidents.js` or `server/src/routes/webhooks.js`, then runs the Zod validation middleware. The webhook route first checks the `x-webhook-secret` header against `WEBHOOK_SECRET`.
4. The controller (`incidentController.js` or `webhookController.js`) calls the Mongoose model `Incident`, which reads or writes MongoDB through `MONGO_URI`.
5. The controller returns JSON to the client. Errors go to `errorHandler.js` and return an error message and status code. React updates its state and re-renders the dashboard or incident detail view.

### REST API

Incident management endpoints are under `/api/incidents`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Return API health and a timestamp. |
| `GET` | `/api/incidents/stats` | Return total, open, active P1, and per-status counts. |
| `GET` | `/api/incidents` | List incidents; accepts `status`, `severity`, `service`, and `q` query parameters. |
| `GET` | `/api/incidents/:id` | Get one incident by MongoDB ID. |
| `POST` | `/api/incidents` | Create an incident and its initial timeline entry. |
| `POST` | `/api/incidents/import` | Append a validated dataset using `{ "incidents": [...] }`. Imports accept up to 500 records. |
| `PATCH` | `/api/incidents/:id` | Partially update incident fields or postmortem data. |
| `POST` | `/api/incidents/:id/timeline` | Add a timeline update and optionally change status. |
| `DELETE` | `/api/incidents/:id` | Delete an incident. |
| `POST` | `/api/webhooks/alert` | Ingest an alert as an incident. Requires the `x-webhook-secret` header. |

The `q` parameter searches title, service, and owner using a case-insensitive match. Status and severity filters match their respective incident fields.

The dashboard's developer tools append imported records; they do not erase existing incidents. The bug-report link opens the user's default email application. This app currently has no authentication, so do not expose its developer tools or API publicly without adding access controls.

## 5. Setup and Installation

1. From the repository root, install backend dependencies and create the local environment file:

   ```sh
   cd server
   npm install
   cp .env.example .env
   ```

   In Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

2. Set the values in `server/.env`:

   - `MONGO_URI`: MongoDB connection string. For MongoDB Atlas, configure database access and network access for the development machine.
   - `PORT`: API port; defaults to `5000`.
   - `CLIENT_ORIGIN`: Allowed client origin; defaults to `http://localhost:5173`.
   - `WEBHOOK_SECRET`: Shared secret that alert senders must provide in the `x-webhook-secret` header.

   Keep the local environment file private; it is excluded from Git.

3. In a separate terminal, install frontend dependencies:

   ```sh
   cd client
   npm install
   ```

The client uses `http://localhost:5000/api` by default. To use another API base URL, define `VITE_API_URL` for the Vite client.

## 6. Running the Application

The database must be reachable using the configured `MONGO_URI`.

1. Optional: load the sample incidents from the `server` directory:

   ```sh
   npm run seed
   ```

   **Warning:** The seed script deletes all existing incident documents in the configured database before inserting its sample data. Run it only against a development or disposable database.

2. Start the backend from the `server` directory:

   ```sh
   npm run dev
   ```

   The API listens on port `5000` by default. `PORT` in `server/.env` can override it.

3. Start the frontend from the `client` directory in another terminal:

   ```sh
   npm run dev
   ```

   Vite serves the client at `http://localhost:5173` by default.

On Windows, `start.bat` in the repository root opens two terminals and starts the backend and frontend together.

## 7. Running the Tests

There is no `package.json` in the repository root, so run each test suite from its own folder.

Run the backend tests from `server/`:

```sh
npm test
```

The backend tests use an in-memory MongoDB instance and do not connect to the configured database. Current result: 12/12 tests pass, including webhook authentication, severity validation, import, filtering, lifecycle, and error cases.

Run the frontend tests and production build from `client/`:

```sh
npm test
npm run build
```

Current result: 18/18 tests pass across 5 test files. The build generates the production client in `client/dist/`.

To run both test suites from the repository root:

```sh
cd server && npm test && cd ../client && npm test
```

## 8. Screenshots

These screenshots were captured from a local run with the sample seed data. They show no `.env` values or database credentials.

### Dashboard

![IncidentPulse dashboard with statistics, filters, developer tools, and incident list](docs/screenshots/dashboard.png)

### Incident Detail and Postmortem

![Incident detail with timeline updates, root cause summary, and follow-up action items](docs/screenshots/incident-detail.png)

## 9. AI Development Experience with Code0

### Overall Workflow

Code0 was used as a planning and coding assistant inside the Code0 desktop app. For each task, I wrote a short prompt, and Code0 inspected the repository and produced a plan. Task notes are kept in `.code0/tasks/`, and full plans are stored outside the repository in `~/.code0/plans/`.

Code0 uses AI agents and providers such as OpenRouter, Codex, Claude, Cursor, and Copilot. I could use only their free plans, so I could not use Code0 for the full project build. Most of the application was built by me. I used Code0 mainly for testing, bug hunting, verification, repository cleanup, and a few focused fixes.

When I did use Code0, it made focused edits, ran relevant checks, and reported what changed. I reviewed the diffs, ran the test suites myself, and tried the app in the browser. I did not let Code0 commit `.env` files or credentials. For repository cleanup, I checked `git status`, `git diff`, and `git worktree list` before removing anything. I used Code0 to merge histories and remove linked worktrees only after confirming that no commits or changes would be lost.

### Code0 Tasks

| Task | How Code0 Helped | Independent Verification | Outcome |
| --- | --- | --- | --- |
| Alert webhook ingest and validation | Implemented `POST /api/webhooks/alert` with shared-secret check, severity validation, Zod-style field errors, and `WEBHOOK_SECRET` in `.env.example`; added server tests. | Read `webhookController.js` and `webhooks.js`; ran `npm test` in `server/` (12/12 pass, including invalid severity, valid alert, and missing secret cases). | Alerts create incidents with an initial timeline entry; bad input and missing secrets are rejected. |
| Client title and timeline postmortem cleanup | Changed the page title to IncidentPulse and cleared postmortem timing fields when a timeline update moves an incident out of Resolved. | Read the server update logic and client detail tests; ran server and client test suites (12/12 and 18/18 pass). | The title is consistent, and resolved timing data does not stay attached to reopened incidents. |
| Automated test suites | Created and stabilized server and client tests for incidents, webhooks, dashboard filters, the create modal, incident detail, dataset import, and developer tools. | Ran `npm test` in `server/` and `client/` and reviewed the test files against the API and UI behavior. | 12 server tests and 18 client tests across 5 files pass, and `npm run build` succeeds. |
| Repository cleanup and worktree consolidation | Preserved uncommitted and untracked work, merged separate branch history into `main`, removed linked worktrees, and verified the final state. | Checked `git worktree list`, `git status`, `git log`, and `git diff`; confirmed a single worktree and no lost commits; reran the test suites. | One clean repository on `main` with full history preserved. |
| Blocker fixes and error handling | Loaded environment variables before app setup, updated the README, and added error handling and tests for incident detail actions (action items, toggle, delete). | Read the commit diff and `IncidentDetail.jsx`; ran the server and client tests and checked the UI locally. | Configuration loads reliably, failed UI actions show an error instead of failing silently, and tests cover the new paths. |

### Known Limitations

- **No authentication or roles:** The UI and API have no login, JWT, or user accounts. Do not expose the API or developer tools publicly without adding access controls.
- **Shared webhook secret only:** The webhook uses one secret in the `x-webhook-secret` header. It has no request signature verification, replay protection, or key rotation.
- **No root test command:** There is no root `package.json`. Run tests from `server/` and `client/` as shown in Section 7.
- **Dataset import limits:** Imports append up to 500 rows or 5 MB per file. There is no duplicate detection, preview, or rollback for partial imports.
- **Destructive seed script:** `npm run seed` deletes all incident documents in the configured database before inserting sample data.
- **Manual refresh for some views:** The app has no real-time updates or notifications; data reloads when the view changes or an action finishes.
- **No pagination:** The incident list loads all matching incidents at once.
- **Local development only:** There is no CI pipeline or deployment configuration. Tests use an in-memory MongoDB instance, while the live app needs a reachable `MONGO_URI`.
- **AI agent free-plan limits:** Code0 used agents and providers such as OpenRouter, Codex, Claude, Cursor, and Copilot. I could use only their free plans, so Code0 was not used for the full project build. It was used mainly for testing, bug hunting, verification, and other focused tasks.
