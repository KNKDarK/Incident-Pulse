import { Router } from "express";
import {
  getIncidents,
  getStats,
  getIncidentById,
  createIncident,
  importIncidents,
  updateIncident,
  addTimelineUpdate,
  deleteIncident,
} from "../controllers/incidentController.js";
import {
  validate,
  createIncidentSchema,
  importIncidentsSchema,
  updateIncidentSchema,
  timelineSchema,
} from "../middleware/validate.js";

const router = Router();

router.get("/stats", getStats);
router.get("/", getIncidents);
router.get("/:id", getIncidentById);
router.post("/", validate(createIncidentSchema), createIncident);
router.post("/import", validate(importIncidentsSchema), importIncidents);
router.patch("/:id", validate(updateIncidentSchema), updateIncident);
router.post("/:id/timeline", validate(timelineSchema), addTimelineUpdate);
router.delete("/:id", deleteIncident);

export default router;
