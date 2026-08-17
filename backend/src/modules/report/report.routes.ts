import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.js";
import { topPlayerReportSchema } from "./report.validation.js";
import { reportController } from "./report.controller.js";

const router= Router();
router.get(
    "/top-players", authenticate, reportController.getTopPlayers
);

export default router;