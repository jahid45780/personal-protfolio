import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./appearance.controller.js";
import { updateAppearanceSchema } from "./appearance.validation.js";

const router = Router();

router.get("/", controller.getAppearance);
router.patch(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateAppearanceSchema }),
  controller.updateAppearance
);

export const appearanceRoutes = router;
