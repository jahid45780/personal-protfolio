import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./navigation.controller.js";
import {
  createMobileNavItemSchema,
  reorderMobileNavItemsSchema,
  updateMobileNavItemSchema,
  updateNavigationSettingsSchema,
} from "./navigation.validation.js";

const router = Router();

router.get("/", controller.getPublicNavigation);
router.get("/admin", protect, requireRole("admin", "superadmin"), controller.getAdminNavigation);
router.patch(
  "/settings",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateNavigationSettingsSchema }),
  controller.updateNavigationSettings
);
router.post(
  "/mobile-items",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createMobileNavItemSchema }),
  controller.addMobileNavItem
);
router.patch(
  "/mobile-items/reorder",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: reorderMobileNavItemsSchema }),
  controller.reorderMobileNavItems
);
router.patch(
  "/mobile-items/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateMobileNavItemSchema }),
  controller.updateMobileNavItem
);
router.delete(
  "/mobile-items/:id",
  protect,
  requireRole("admin", "superadmin"),
  controller.deleteMobileNavItem
);

export const navigationRoutes = router;
