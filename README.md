# IncidentPulse

IncidentPulse is a practical incident and postmortem tracker for DevOps teams. It provides one place to record service incidents, follow status changes and investigation notes, and capture root causes and follow-up actions so operational incidents can be reviewed and learned from.

## 1. Project Name and Purpose

**IncidentPulse** helps teams track an incident from initial report through investigation, monitoring, and resolution. A dashboard summarizes current incidents, while each incident has a timeline and a postmortem area for documenting what happened and what should be done next.

## 2. Features and Functionality

- **Dashboard statistics:** Shows total incidents, open incidents, active P1 incidents, and status counts, aggregated by the API.
- **Search and filters:** Search incident titles, services, and owners; filter by status and severity. The API also supports an exact service filter.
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
| Code0 VS Code Extension | AI development assistant used during implementation; it is not a runtime dependency. |

## 4. Application Architecture

```text
Incident-Pulse/
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── api/incidents.js
│   │   ├── components/
│   │   │   ├── Badges.jsx
│   │   │   └── CreateIncidentModal.jsx
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── pages/IncidentDetail.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/incidentController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── models/Incident.js
│   │   ├── routes/incidents.js
│   │   ├── app.js
│   │   └── seed.js
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── .gitignore
└── README.md
```

`docs/` is not present in the repository yet; create it when adding the submission screenshots listed below.

### REST API

All incident endpoints are under `/api/incidents`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Return API health and a timestamp. |
| `GET` | `/api/incidents/stats` | Return total, open, active P1, and per-status counts. |
| `GET` | `/api/incidents` | List incidents; accepts `status`, `severity`, `service`, and `q` query parameters. |
| `GET` | `/api/incidents/:id` | Get one incident by MongoDB ID. |
| `POST` | `/api/incidents` | Create an incident and its initial timeline entry. |
| `PATCH` | `/api/incidents/:id` | Partially update incident fields or postmortem data. |
| `POST` | `/api/incidents/:id/timeline` | Add a timeline update and optionally change status. |
| `DELETE` | `/api/incidents/:id` | Delete an incident. |

The `q` parameter searches title, service, and owner using a case-insensitive match. Status and severity filters match their respective incident fields.

## 5. Setup and Installation

1. Clone the public repository:

   ```sh
   git clone <your-public-repository-url>
   cd Incident-Pulse
   ```

2. Install backend dependencies and create the local environment file:

   ```sh
   cd server
   npm install
   cp .env.example .env
   ```

   In Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

3. Edit `server/.env` and replace `your_mongodb_connection_string` with a MongoDB connection string. For MongoDB Atlas, configure the database user and network access so the development machine can connect. Keep the real `.env` private; it is excluded from Git.

4. In a separate terminal, install frontend dependencies:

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

## 7. Screenshots

Add these screenshots under `docs/` before submission:

- `docs/dashboard.png` — dashboard and incident list
- `docs/create-modal.png` — create incident modal
- `docs/detail-timeline.png` — incident detail and timeline
- `docs/postmortem.png` — root cause and action items

## 8. AI Development Experience

I used the Code0 VS Code Extension as an AI development assistant while building IncidentPulse, using it to support implementation and iteration. I independently checked the resulting work against the source code and requirements, including validating client imports with the Vite production build and checking the API routes and validation schemas. AI suggestions were treated as drafts: I reviewed the changes and verified them with the project tooling rather than relying on generated output alone.

Before submitting, update this section if needed so it accurately describes your own development process and verification.

## 9. Code0 Task Notes

Replace the placeholders with three to five specific tasks you personally worked on. Include what Code0 contributed, how you independently verified the work, and the final outcome.

| Task | How Code0 Helped | Independent Verification | Final Outcome |
| --- | --- | --- | --- |
| `[Task 1: describe the task]` | `[Describe the specific assistance]` | `[Describe the checks you personally ran]` | `[Describe the verified result]` |
| `[Task 2: describe the task]` | `[Describe the specific assistance]` | `[Describe the checks you personally ran]` | `[Describe the verified result]` |
| `[Task 3: describe the task]` | `[Describe the specific assistance]` | `[Describe the checks you personally ran]` | `[Describe the verified result]` |
