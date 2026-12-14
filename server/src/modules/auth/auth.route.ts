import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { authRateLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  changePasswordController,
  loginController,
  logoutController,
  meController,
  setupAdminController,
  setupStatusController,
} from "./auth.controller.js";
import { changePasswordSchema, loginSchema, setupAdminSchema } from "./auth.validation.js";

const router = Router();

router.get("/setup-status", setupStatusController);
router.post("/setup", authRateLimiter, validate({ body: setupAdminSchema }), setupAdminController);
router.post("/login", authRateLimiter, validate({ body: loginSchema }), loginController);
router.post("/logout", protect, logoutController);
router.get("/me", protect, requireRole("admin", "superadmin"), meController);
router.patch(
  "/change-password",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: changePasswordSchema }),
  changePasswordController
);

export const authRoutes = router;
