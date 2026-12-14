import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { getSummaryController, trackViewController } from "./analytics.controller.js";
import { trackViewSchema } from "./analytics.validation.js";

const router = Router();

router.post("/track", validate({ body: trackViewSchema }), trackViewController);
router.get("/summary", protect, requireRole("admin", "superadmin"), getSummaryController);

export const analyticsRoutes = router;
