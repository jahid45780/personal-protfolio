import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createProjectController,
  deleteProjectController,
  getProjectController,
  listAdminProjectsController,
  listPublicProjectsController,
  reorderProjectsController,
  updateProjectController,
} from "./project.controller.js";
import {
  createProjectSchema,
  reorderProjectsSchema,
  updateProjectSchema,
} from "./project.validation.js";

const router = Router();

router.get("/", listPublicProjectsController);
router.get("/admin/all", protect, requireRole("admin", "superadmin"), listAdminProjectsController);
router.patch(
  "/reorder",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: reorderProjectsSchema }),
  reorderProjectsController
);
router.get("/:id", getProjectController);
router.post(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createProjectSchema }),
  createProjectController
);
router.patch(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateProjectSchema }),
  updateProjectController
);
router.put(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createProjectSchema }),
  updateProjectController
);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteProjectController);

export const projectRoutes = router;
