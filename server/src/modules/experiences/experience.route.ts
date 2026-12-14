import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createExperienceController,
  deleteExperienceController,
  listAdminExperiencesController,
  listExperiencesController,
  reorderExperiencesController,
  updateExperienceController,
} from "./experience.controller.js";
import {
  createExperienceSchema,
  reorderExperiencesSchema,
  updateExperienceSchema,
} from "./experience.validation.js";

const router = Router();

router.get("/", listExperiencesController);
router.get("/admin/all", protect, requireRole("admin", "superadmin"), listAdminExperiencesController);
router.patch("/reorder", protect, requireRole("admin", "superadmin"), validate({ body: reorderExperiencesSchema }), reorderExperiencesController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createExperienceSchema }), createExperienceController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateExperienceSchema }), updateExperienceController);
router.put("/:id", protect, requireRole("admin", "superadmin"), validate({ body: createExperienceSchema }), updateExperienceController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteExperienceController);

export const experienceRoutes = router;
