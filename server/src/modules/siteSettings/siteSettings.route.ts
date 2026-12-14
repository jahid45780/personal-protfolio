import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  discardDraftController,
  getAdminSiteSettingsController,
  getSiteSettingsController,
  publishSiteSettingsController,
  restoreSnapshotController,
  saveDraftController,
  updateSiteSettingsController,
} from "./siteSettings.controller.js";
import { updateSiteSettingsSchema } from "./siteSettings.validation.js";

const router = Router();

router.get("/", getSiteSettingsController);
router.get("/admin", protect, requireRole("admin", "superadmin"), getAdminSiteSettingsController);
router.put("/", protect, requireRole("admin", "superadmin"), validate({ body: updateSiteSettingsSchema }), updateSiteSettingsController);
router.patch("/", protect, requireRole("admin", "superadmin"), validate({ body: updateSiteSettingsSchema }), updateSiteSettingsController);
router.put("/draft", protect, requireRole("admin", "superadmin"), validate({ body: updateSiteSettingsSchema }), saveDraftController);
router.post("/publish", protect, requireRole("admin", "superadmin"), validate({ body: updateSiteSettingsSchema }), publishSiteSettingsController);
router.post("/discard-draft", protect, requireRole("admin", "superadmin"), discardDraftController);
router.post("/restore/:snapshotId", protect, requireRole("admin", "superadmin"), restoreSnapshotController);

export const siteSettingsRoutes = router;
