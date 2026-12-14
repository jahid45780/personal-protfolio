import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import {
  uploadImage,
  uploadSubtitle,
  uploadVideo,
} from "../../middlewares/upload.middleware.js";
import {
  activitiesController,
  deleteMediaController,
  overviewController,
  uploadBatchMediaController,
  uploadMediaController,
  uploadSubtitleController,
  uploadVideoMediaController,
} from "./admin.controller.js";

const router = Router();

router.use(protect, requireRole("admin", "superadmin"));

router.get("/overview", overviewController);
router.get("/activities", activitiesController);
router.post("/upload", uploadImage.single("file"), uploadMediaController);
router.post("/upload-batch", uploadImage.array("files", 20), uploadBatchMediaController);
router.post("/upload-video", uploadVideo.single("file"), uploadVideoMediaController);
router.post("/upload-subtitle", uploadSubtitle.single("file"), uploadSubtitleController);
router.delete("/upload/:filename", deleteMediaController);

export const adminRoutes = router;
