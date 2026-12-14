import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createSocialLinkController,
  deleteSocialLinkController,
  listSocialLinksController,
  updateSocialLinkController,
} from "./socialLink.controller.js";
import { createSocialLinkSchema, updateSocialLinkSchema } from "./socialLink.validation.js";

const router = Router();

router.get("/", listSocialLinksController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createSocialLinkSchema }), createSocialLinkController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateSocialLinkSchema }), updateSocialLinkController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteSocialLinkController);

export const socialLinkRoutes = router;
