import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { contactRateLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createMessageController,
  deleteMessageController,
  listMessagesController,
  updateMessageStatusController,
} from "./message.controller.js";
import { createMessageSchema, updateMessageStatusSchema } from "./message.validation.js";

const router = Router();

router.post("/", contactRateLimiter, validate({ body: createMessageSchema }), createMessageController);
router.get("/", protect, requireRole("admin", "superadmin"), listMessagesController);
router.patch("/:id/status", protect, requireRole("admin", "superadmin"), validate({ body: updateMessageStatusSchema }), updateMessageStatusController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteMessageController);

export const messageRoutes = router;
