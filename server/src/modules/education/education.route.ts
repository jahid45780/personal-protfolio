import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createEducationController,
  deleteEducationController,
  listEducationController,
  updateEducationController,
} from "./education.controller.js";
import { createEducationSchema, updateEducationSchema } from "./education.validation.js";

const router = Router();

router.get("/", listEducationController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createEducationSchema }), createEducationController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateEducationSchema }), updateEducationController);
router.put("/:id", protect, requireRole("admin", "superadmin"), validate({ body: createEducationSchema }), updateEducationController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteEducationController);

export const educationRoutes = router;
