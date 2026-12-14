import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./integrations.controller.js";
import {
  testIntegrationSchema,
  updateIntegrationsSchema,
} from "./integrations.validation.js";

const router = Router();

router.get("/public", controller.getPublicIntegrations);
router.get("/admin", protect, requireRole("admin", "superadmin"), controller.getAdminIntegrations);
router.patch(
  "/admin",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateIntegrationsSchema }),
  controller.updateIntegrations
);
router.post(
  "/test",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: testIntegrationSchema }),
  controller.testIntegration
);

export const integrationsRoutes = router;
