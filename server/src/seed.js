import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Incident from "./models/Incident.js";

dotenv.config();

const samples = [
  {
    title: "API Gateway 502 spikes in ap-south-1",
    service: "api-gateway",
    severity: "P1",
    status: "Investigating",
    description: "Elevated 502 Bad Gateway responses observed after ingress config rollout.",
    owner: "Koushik",
    timeline: [
      { message: "PagerDuty alert triggered at 4.2% error rate.", status: "Investigating", author: "Koushik" },
    ],
  },
  {
    title: "Payment webhook retry backlog",
    service: "payments",
    severity: "P2",
    status: "Identified",
    description: "Webhook consumer lagging behind by ~18 minutes due to Redis timeout.",
    owner: "Ananya",
    timeline: [
      { message: "Identified connection pool exhaustion on Redis replica.", status: "Identified", author: "Ananya" },
    ],
  },
  {
    title: "TLS certificate expiry warning on docs subdomain",
    service: "cdn",
    severity: "P3",
    status: "Monitoring",
    description: "Automated renewal failed on docs endpoint; manual cert rotation applied.",
    owner: "Rohan",
    timeline: [
      { message: "Renewed certificate and monitoring auto-renew job.", status: "Monitoring", author: "Rohan" },
    ],
  },
  {
    title: "Auth token refresh latency degradation",
    service: "auth-api",
    severity: "P2",
    status: "Resolved",
    description: "p95 latency rose from 90ms to 1.4s due to missing index on sessions collection.",
    owner: "Koushik",
    timeline: [
      { message: "Added compound index on userId + expiresAt.", status: "Monitoring", author: "Koushik" },
      { message: "Latency returned to baseline (85ms).", status: "Resolved", author: "Koushik" },
    ],
    postmortem: {
      rootCause: "Unindexed cleanup query triggered full collection scan during peak traffic.",
      resolvedAt: new Date(),
      durationMinutes: 42,
      actionItems: [
        { task: "Add index migration check to CI pipeline", done: true },
        { task: "Configure slow query alert above 250ms", done: false },
      ],
    },
  },
];

const run = async () => {
  await connectDB();
  await Incident.deleteMany({});
  await Incident.insertMany(samples);
  console.log(`Seeded ${samples.length} sample incidents.`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
