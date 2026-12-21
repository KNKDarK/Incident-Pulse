import Incident from "../models/Incident.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, service, q } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (service) filter.service = service.toLowerCase();
    if (q) {
      const safeQuery = escapeRegex(String(q));
      filter.$or = [
        { title: { $regex: safeQuery, $options: "i" } },
        { service: { $regex: safeQuery, $options: "i" } },
        { owner: { $regex: safeQuery, $options: "i" } },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const [statusCounts, activeP1Count, total] = await Promise.all([
      Incident.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Incident.countDocuments({ severity: "P1", status: { $ne: "Resolved" } }),
      Incident.countDocuments(),
    ]);

    const byStatus = {
      Investigating: 0,
      Identified: 0,
      Monitoring: 0,
      Resolved: 0,
    };

    for (const row of statusCounts) {
      if (row._id in byStatus) byStatus[row._id] = row.count;
    }

    res.json({
      total,
      activeP1: activeP1Count,
      open: total - byStatus.Resolved,
      byStatus,
    });
  } catch (err) {
    next(err);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

export const createIncident = async (req, res, next) => {
  try {
    const incident = await Incident.create({
      ...req.body,
      timeline: [
        {
          message: "Incident opened and initial investigation started.",
          status: "Investigating",
          author: req.body.owner,
        },
      ],
    });
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

export const importIncidents = async (req, res, next) => {
  try {
    const incidents = await Incident.insertMany(
      req.body.incidents.map(({ status = "Investigating", ...incident }) => ({
        ...incident,
        status,
        timeline: [
          {
            message: status === "Investigating"
              ? "Incident opened and initial investigation started."
              : `Incident imported with status ${status}.`,
            status,
            author: incident.owner,
          },
        ],
      }))
    );
    res.status(201).json({ imported: incidents.length });
  } catch (err) {
    next(err);
  }
};

export const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });

    const { title, service, severity, status, description, owner, postmortem } = req.body;

    if (title !== undefined) incident.title = title;
    if (service !== undefined) incident.service = service;
    if (severity !== undefined) incident.severity = severity;
    if (description !== undefined) incident.description = description;
    if (owner !== undefined) incident.owner = owner;

    if (status && status !== incident.status) {
      incident.status = status;
      if (status === "Resolved") {
        const resolvedAt = new Date();
        const durationMinutes = Math.max(
          1,
          Math.round((resolvedAt - incident.createdAt) / 60000)
        );
        incident.postmortem.resolvedAt = resolvedAt;
        incident.postmortem.durationMinutes = durationMinutes;
      } else {
        incident.postmortem.resolvedAt = null;
        incident.postmortem.durationMinutes = null;
      }
    }

    if (postmortem) {
      if (postmortem.rootCause !== undefined) {
        incident.postmortem.rootCause = postmortem.rootCause;
      }
      if (postmortem.actionItems !== undefined) {
        incident.postmortem.actionItems = postmortem.actionItems;
      }
    }

    const updated = await incident.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const addTimelineUpdate = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });

    const nextStatus = req.body.status || incident.status;
    incident.timeline.push({
      message: req.body.message,
      status: nextStatus,
      author: req.body.author,
    });

    if (nextStatus !== incident.status) {
      incident.status = nextStatus;
      if (nextStatus === "Resolved") {
        const resolvedAt = new Date();
        incident.postmortem.resolvedAt = resolvedAt;
        incident.postmortem.durationMinutes = Math.max(
          1,
          Math.round((resolvedAt - incident.createdAt) / 60000)
        );
      } else {
        incident.postmortem.resolvedAt = null;
        incident.postmortem.durationMinutes = null;
      }
    }

    await incident.save();
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

export const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json({ message: "Incident deleted", id: incident._id });
  } catch (err) {
    next(err);
  }
};
