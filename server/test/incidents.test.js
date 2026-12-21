import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 30_000 } });
  await mongoose.connect(mongo.getUri());
}, { timeout: 180_000 });

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

const validIncident = (overrides = {}) => ({
  title: "Payments API outage",
  service: "payments",
  severity: "P1",
  description: "Elevated request failures in the payments API.",
  owner: "On-call",
  ...overrides,
});

test("GET /api/health returns an OK status and timestamp", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.ok(Number.isFinite(Date.parse(response.body.timestamp)));
});

test("GET /api/incidents supports query filters and stats have the expected shape", async () => {
  const payments = await request(app)
    .post("/api/incidents")
    .send(validIncident());
  const search = await request(app)
    .post("/api/incidents")
    .send(validIncident({
      title: "Search latency",
      service: "search",
      severity: "P2",
      description: "Search requests are taking too long.",
      owner: "Search team",
    }));

  await request(app)
    .patch(`/api/incidents/${search.body._id}`)
    .send({ status: "Resolved" })
    .expect(200);

  const filtered = await request(app)
    .get("/api/incidents")
    .query({ status: "Resolved", severity: "P2", service: "SEARCH", q: "latency" });
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.length, 1);
  assert.equal(filtered.body[0]._id, search.body._id);

  const stats = await request(app).get("/api/incidents/stats");
  assert.equal(stats.status, 200);
  assert.deepEqual(stats.body, {
    total: 2,
    activeP1: 1,
    open: 1,
    byStatus: {
      Investigating: 1,
      Identified: 0,
      Monitoring: 0,
      Resolved: 1,
    },
  });
  assert.ok(payments.body._id);
});

test("POST /api/incidents accepts valid data and creates the initial timeline entry", async () => {
  const response = await request(app)
    .post("/api/incidents")
    .send(validIncident({ service: "  Payments  " }));

  assert.equal(response.status, 201);
  assert.equal(response.body.title, "Payments API outage");
  assert.equal(response.body.service, "payments");
  assert.equal(response.body.timeline.length, 1);
  assert.equal(response.body.timeline[0].status, "Investigating");
  assert.equal(response.body.timeline[0].author, "On-call");
});

test("POST /api/incidents/import appends a validated dataset", async () => {
  const response = await request(app)
    .post("/api/incidents/import")
    .send({
      incidents: [
        validIncident(),
        validIncident({
          title: "Search latency",
          service: "search",
          severity: "P2",
          status: "Resolved",
          description: "Search requests are taking too long.",
          owner: "Search team",
        }),
      ],
    });

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, { imported: 2 });
  const imported = await request(app).get("/api/incidents");
  assert.equal(imported.body.length, 2);
  const searchIncident = imported.body.find((incident) => incident.title === "Search latency");
  assert.equal(searchIncident.timeline[0].author, "Search team");
  assert.equal(searchIncident.timeline[0].message, "Incident imported with status Resolved.");
  assert.equal(searchIncident.status, "Resolved");
});

test("POST /api/incidents/import rejects the whole dataset when a row is invalid", async () => {
  const response = await request(app)
    .post("/api/incidents/import")
    .send({
      incidents: [
        validIncident(),
        validIncident({ title: "Bad", severity: "P0" }),
      ],
    });

  assert.equal(response.status, 400);
  const incidents = await request(app).get("/api/incidents");
  assert.equal(incidents.body.length, 0);
});

test("POST /api/incidents rejects missing and invalid fields with Zod details", async () => {
  const missing = await request(app).post("/api/incidents").send({});
  assert.equal(missing.status, 400);
  assert.equal(missing.body.error, "Validation failed");
  assert.ok(missing.body.details.some((detail) => detail.field === "title"));

  const invalid = await request(app)
    .post("/api/incidents")
    .send(validIncident({ title: "Bad", severity: "P0" }));
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, "Validation failed");
  assert.ok(invalid.body.details.some((detail) => detail.field === "severity"));
});

test("status and timeline changes persist across requests", async () => {
  const created = await request(app)
    .post("/api/incidents")
    .send(validIncident());

  const resolved = await request(app)
    .patch(`/api/incidents/${created.body._id}`)
    .send({ status: "Resolved" });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.body.status, "Resolved");
  assert.ok(Number.isFinite(Date.parse(resolved.body.postmortem.resolvedAt)));
  assert.ok(resolved.body.postmortem.durationMinutes >= 1);

  const timeline = await request(app)
    .post(`/api/incidents/${created.body._id}/timeline`)
    .send({
      message: "Mitigation rolled back; monitoring service recovery.",
      status: "Monitoring",
      author: "On-call",
    });
  assert.equal(timeline.status, 201);
  assert.equal(timeline.body.status, "Monitoring");
  assert.equal(timeline.body.timeline.length, 2);
  assert.equal(timeline.body.timeline[1].message, "Mitigation rolled back; monitoring service recovery.");
  assert.equal(timeline.body.postmortem.resolvedAt, null);

  const fetched = await request(app).get(`/api/incidents/${created.body._id}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.status, "Monitoring");
  assert.equal(fetched.body.timeline[1].author, "On-call");
});

test("unknown routes return the documented 404 error", async () => {
  const response = await request(app).get("/api/unknown");

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: "Route not found: /api/unknown" });
});

test("malformed incident IDs and JSON requests return 400 errors", async () => {
  const malformedId = await request(app).get("/api/incidents/not-an-object-id");
  assert.equal(malformedId.status, 400);
  assert.deepEqual(malformedId.body, { error: "Invalid incident ID format" });

  const malformedJson = await request(app)
    .post("/api/incidents")
    .set("Content-Type", "application/json")
    .send('{"title":');
  assert.equal(malformedJson.status, 400);
  assert.equal(typeof malformedJson.body.error, "string");
});

test("webhook ingest rejects invalid severity with field details", async () => {
  process.env.WEBHOOK_SECRET = "test-webhook-secret";

  const response = await request(app)
    .post("/api/webhooks/alert")
    .set("x-webhook-secret", "test-webhook-secret")
    .send({
      title: "Database connection outage",
      service: "database",
      description: "Database clients are unable to connect.",
      severity: "P0",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, "Validation failed");
  assert.ok(response.body.details.some((detail) => detail.field === "severity"));
});

test("webhook ingest creates an incident with a valid alert", async () => {
  process.env.WEBHOOK_SECRET = "test-webhook-secret";

  const response = await request(app)
    .post("/api/webhooks/alert")
    .set("x-webhook-secret", "test-webhook-secret")
    .send({
      title: "Database connection outage",
      service: "database",
      description: "Database clients are unable to connect.",
      severity: "P1",
      source: "prometheus",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.incident.title, "Database connection outage");
  assert.equal(response.body.incident.severity, "P1");
  assert.equal(response.body.incident.owner, "webhook:prometheus");
  assert.equal(response.body.incident.timeline[0].status, "Investigating");
});

test("webhook ingest rejects missing authentication", async () => {
  process.env.WEBHOOK_SECRET = "test-webhook-secret";

  const response = await request(app)
    .post("/api/webhooks/alert")
    .send({
      title: "Database connection outage",
      service: "database",
      description: "Database clients are unable to connect.",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.error, "Invalid or missing webhook secret");
});
