import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./responsiveSettings.controller.js";
import { updateResponsiveSettingsSchema } from "./responsiveSettings.validation.js";

const router = Router();

router.get("/", controller.getResponsiveSettings);
router.patch(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateResponsiveSettingsSchema }),
  controller.updateResponsiveSettings
);

export const responsiveSettingsRoutes = router;
