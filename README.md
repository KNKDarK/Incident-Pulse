# IncidentPulse

IncidentPulse is a practical incident and postmortem tracker for DevOps teams. It provides one place to record service incidents, follow status changes and investigation notes, and capture root causes and follow-up actions so operational incidents can be reviewed and learned from.

## 1. Project Name and Purpose

**IncidentPulse** helps teams track an incident from initial report through investigation, monitoring, and resolution. A dashboard summarizes current incidents, while each incident has a timeline and a postmortem area for documenting what happened and what should be done next.

## 2. Features and Functionality

- **Dashboard statistics:** Shows total incidents, open incidents, active P1 incidents, and status counts, aggregated by the API.
- **Search and filters:** Search incident titles, services, and owners; filter by status and severity. The API also supports an exact service filter.
- **Dataset import:** Developers can append incident records from CSV or Excel (`.xlsx`) files on the dashboard. Files require `title`, `service`, `description`, and `owner` columns; `severity` defaults to P3 and `status` defaults to Investigating. Imports are limited to 500 rows and 5 MB.
- **Bug reports:** The dashboard includes an email link to report issues to `knkssmk@gmail.com`.
- **Incident lifecycle:** Create and view incidents in the UI; the REST API supports create, read, partial update, and delete operations.
- **Validation:** Request bodies are validated with Zod before persistence; Mongoose schemas also enforce required fields, enums, defaults, and timestamps.
- **Timeline updates:** Add a message, author, and status to an incident timeline. Creating an incident adds an initial timeline entry.
- **Resolution time:** When an incident is resolved, the API records its resolution time and calculates `durationMinutes` from incident creation to resolution, rounded to minutes with a minimum of one minute.
- **Postmortems:** Record a root-cause summary and create or complete follow-up action items.

## 3. Technologies Used

| Technology | Use |
| --- | --- |
| MongoDB Atlas | MongoDB hosting; provide its connection string through `MONGO_URI`. |
| Express.js | REST API server. |
| React.js and Vite | Client interface and development/build tooling. |
| Node.js | JavaScript runtime for the API and tooling. |
| Mongoose | MongoDB models, schema validation, and queries. |
| Zod | Request validation for incident, update, and timeline payloads. |
| lucide-react | Icons in the client interface. |
| Vitest and Node.js test runner | Client and server test suites. |

## 4. Application Architecture

```text
Incident-Pulse/
├── client/
│   ├── public/favicon.svg
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── api/incidents.js
│       ├── components/Badges.jsx
│       ├── components/CreateIncidentModal.jsx
│       ├── components/CreateIncidentModal.test.jsx
│       ├── pages/IncidentDetail.jsx
│       ├── pages/IncidentDetail.test.jsx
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
├── .gitignore
└── README.md
```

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
| `POST` | `/api/webhooks/alert` | Ingest an alert as an incident. |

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

2. Set `MONGO_URI` in `server/.env` to a MongoDB connection string. For MongoDB Atlas, configure database access and network access for the development machine. `PORT` and `CLIENT_ORIGIN` can also be set there; the server defaults to port `5000` and the client origin `http://localhost:5173`. Keep the local environment file private; it is excluded from Git.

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

## 7. Verification

Run the backend tests from `server/`:

```sh
npm test
```

The backend tests use an in-memory MongoDB instance and do not connect to the configured database.

Run the frontend tests and production build from `client/`:

```sh
npm test
npm run build
```
