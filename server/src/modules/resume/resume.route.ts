import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { uploadResumePdf } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  getResumeController,
  updateResumeController,
  uploadResumeController,
} from "./resume.controller.js";
import { updateResumeSchema } from "./resume.validation.js";

const router = Router();

router.get("/", getResumeController);
router.patch("/", protect, requireRole("admin", "superadmin"), validate({ body: updateResumeSchema }), updateResumeController);
router.post("/upload", protect, requireRole("admin", "superadmin"), uploadResumePdf.single("resume"), uploadResumeController);

export const resumeRoutes = router;
