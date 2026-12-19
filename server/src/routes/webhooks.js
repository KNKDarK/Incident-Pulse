import { Router } from "express";
import { ingestAlertWebhook } from "../controllers/webhookController.js";

const router = Router();

router.post("/alert", ingestAlertWebhook);

export default router;
