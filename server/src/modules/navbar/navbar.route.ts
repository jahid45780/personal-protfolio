import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./navbar.controller.js";
import {
  createNavLinkSchema,
  reorderNavLinksSchema,
  updateNavbarSettingsSchema,
  updateNavLinkSchema,
} from "./navbar.validation.js";

const router = Router();

router.get("/", controller.getPublicNavbar);
router.get("/admin", protect, requireRole("admin", "superadmin"), controller.getAdminNavbar);
router.patch(
  "/settings",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateNavbarSettingsSchema }),
  controller.updateNavbarSettings
);
router.post(
  "/links",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createNavLinkSchema }),
  controller.addNavLink
);
router.patch(
  "/links/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateNavLinkSchema }),
  controller.updateNavLink
);
router.delete(
  "/links/:id",
  protect,
  requireRole("admin", "superadmin"),
  controller.deleteNavLink
);
router.patch(
  "/reorder",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: reorderNavLinksSchema }),
  controller.reorderNavLinks
);

export const navbarRoutes = router;
