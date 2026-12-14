import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createServiceController,
  deleteServiceController,
  listServicesController,
  updateServiceController,
} from "./service.controller.js";
import { createServiceSchema, updateServiceSchema } from "./service.validation.js";

const router = Router();

router.get("/", listServicesController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createServiceSchema }), createServiceController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateServiceSchema }), updateServiceController);
router.put("/:id", protect, requireRole("admin", "superadmin"), validate({ body: createServiceSchema }), updateServiceController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteServiceController);

export const serviceRoutes = router;
