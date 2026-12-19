import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { uploadResume } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  getResumeController,
  deleteResumeController,
  downloadResumeController,
  updateResumeController,
  uploadResumeController,
} from "./resume.controller.js";
import { updateResumeSchema } from "./resume.validation.js";

const router = Router();

router.get("/", getResumeController);
router.get("/download", downloadResumeController);
router.get("/download/:format", downloadResumeController);
router.patch("/", protect, requireRole("admin", "superadmin"), validate({ body: updateResumeSchema }), updateResumeController);
router.post("/upload", protect, requireRole("admin", "superadmin"), uploadResume.single("resume"), uploadResumeController);
router.delete("/format/:format", protect, requireRole("admin", "superadmin"), deleteResumeController);

export const resumeRoutes = router;
