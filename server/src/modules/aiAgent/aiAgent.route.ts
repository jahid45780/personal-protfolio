import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./aiAgent.controller.js";
import {
  chatRequestSchema,
  createKnowledgeSchema,
  knowledgeQuerySchema,
  updateAiSettingsSchema,
  updateKnowledgeSchema,
} from "./aiAgent.validation.js";

const aiChatIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many AI chat requests from this IP. Please slow down briefly.",
  },
});

const publicRouter = Router();
publicRouter.get("/config", controller.getPublicConfig);
publicRouter.post(
  "/chat",
  aiChatIpLimiter,
  validate({ body: chatRequestSchema }),
  controller.postChat
);

const adminRouter = Router();
adminRouter.use(protect, requireRole("admin", "superadmin"));

adminRouter.get("/settings", controller.getAdminSettings);
adminRouter.put(
  "/settings",
  validate({ body: updateAiSettingsSchema }),
  controller.putAdminSettings
);

adminRouter.get(
  "/knowledge",
  validate({ query: knowledgeQuerySchema }),
  controller.getAdminKnowledge
);
adminRouter.post(
  "/knowledge",
  validate({ body: createKnowledgeSchema }),
  controller.postAdminKnowledge
);
adminRouter.put(
  "/knowledge/:id",
  validate({ body: updateKnowledgeSchema }),
  controller.putAdminKnowledge
);
adminRouter.delete("/knowledge/:id", controller.deleteAdminKnowledge);

adminRouter.get("/analytics", controller.getAdminAnalytics);
adminRouter.get("/conversations", controller.getAdminConversations);
adminRouter.delete("/conversations/:id", controller.deleteAdminConversation);
adminRouter.delete("/conversations", controller.clearAdminConversations);

export const aiAgentPublicRoutes = publicRouter;
export const aiAgentAdminRoutes = adminRouter;
