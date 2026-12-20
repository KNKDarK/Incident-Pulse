import Incident from "../models/Incident.js";

export const ingestAlertWebhook = async (req, res, next) => {
  try {
    const secret = req.headers["x-webhook-secret"];
    if (!secret || secret !== process.env.WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Invalid or missing webhook secret" });
    }

    const { title, service, description } = req.body;
    const severity = req.body.severity || "P2";
    const source = req.body.source || "alertmanager";

    const errors = [];
    if (!title || typeof title !== "string" || title.trim().length < 5) {
      errors.push({ field: "title", message: "Title must be at least 5 characters" });
    }
    if (!service || typeof service !== "string" || !service.trim()) {
      errors.push({ field: "service", message: "Service is required" });
    }
    if (!description || typeof description !== "string" || !description.trim()) {
      errors.push({ field: "description", message: "Description is required" });
    }
    if (!["P1", "P2", "P3", "P4"].includes(severity)) {
      errors.push({ field: "severity", message: "Severity must be one of P1, P2, P3, or P4" });
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }

    const owner = `webhook:${source}`;
    const incident = await Incident.create({
      title: title.trim(),
      service: service.trim(),
      description: description.trim(),
      severity,
      status: "Investigating",
      owner,
      timeline: [
        {
          message: `Incident opened from webhook source "${source}".`,
          status: "Investigating",
          author: owner,
        },
      ],
    });

    res.status(201).json({
      message: "Alert ingested as incident",
      incident,
    });
  } catch (err) {
    next(err);
  }
};
