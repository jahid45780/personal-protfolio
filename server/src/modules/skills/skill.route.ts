import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createSkillController,
  deleteSkillController,
  listAdminSkillsController,
  listSkillsController,
  reorderSkillsController,
  updateSkillController,
} from "./skill.controller.js";
import {
  createSkillSchema,
  reorderSkillsSchema,
  updateSkillSchema,
} from "./skill.validation.js";

const router = Router();

router.get("/", listSkillsController);
router.get("/admin/all", protect, requireRole("admin", "superadmin"), listAdminSkillsController);
router.patch("/reorder", protect, requireRole("admin", "superadmin"), validate({ body: reorderSkillsSchema }), reorderSkillsController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createSkillSchema }), createSkillController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateSkillSchema }), updateSkillController);
router.put("/:id", protect, requireRole("admin", "superadmin"), validate({ body: createSkillSchema }), updateSkillController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteSkillController);

export const skillRoutes = router;
