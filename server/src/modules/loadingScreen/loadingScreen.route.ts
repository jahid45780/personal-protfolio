import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./loadingScreen.controller.js";
import { updateLoadingScreenSchema } from "./loadingScreen.validation.js";

const router = Router();

router.get("/", controller.getPublicLoadingScreen);
router.patch(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateLoadingScreenSchema }),
  controller.updateLoadingScreen
);

export const loadingScreenRoutes = router;
