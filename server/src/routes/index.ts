import { Router } from "express";
import { isMongoConnected, isServerlessRuntime } from "../config/database.js";
import { isCloudinaryConfigured } from "../utils/cloudinary.js";
import { adminRoutes } from "../modules/admin/admin.route.js";
import { aiAgentAdminRoutes, aiAgentPublicRoutes } from "../modules/aiAgent/aiAgent.route.js";
import { analyticsRoutes } from "../modules/analytics/analytics.route.js";
import { authRoutes } from "../modules/auth/auth.route.js";
import { blogRoutes } from "../modules/blog/blog.route.js";
import { blogCategoryRoutes } from "../modules/blogCategories/blogCategory.route.js";
import { educationRoutes } from "../modules/education/education.route.js";
import { experienceRoutes } from "../modules/experiences/experience.route.js";
import { integrationsRoutes } from "../modules/integrations/integrations.route.js";
import { messageRoutes } from "../modules/messages/message.route.js";
import { navbarRoutes } from "../modules/navbar/navbar.route.js";
import { navigationRoutes } from "../modules/navigation/navigation.route.js";
import { loadingScreenRoutes } from "../modules/loadingScreen/loadingScreen.route.js";
import { appearanceRoutes } from "../modules/appearance/appearance.route.js";
import { responsiveSettingsRoutes } from "../modules/responsiveSettings/responsiveSettings.route.js";
import { projectRoutes } from "../modules/projects/project.route.js";
import { resumeRoutes } from "../modules/resume/resume.route.js";
import { serviceRoutes } from "../modules/services/service.route.js";
import { siteSettingsRoutes } from "../modules/siteSettings/siteSettings.route.js";
import { skillRoutes } from "../modules/skills/skill.route.js";
import { socialLinkRoutes } from "../modules/socialLinks/socialLink.route.js";
import { testimonialRoutes } from "../modules/testimonials/testimonial.route.js";

const router = Router();

router.get("/health", (_req, res) => {
  const databaseMode = isMongoConnected()
    ? "mongodb-atlas"
    : isServerlessRuntime
    ? "ephemeral-tmp-store"
    : "local-persistent-store";

  res.status(200).json({
    success: true,
    status: "ok",
    database: databaseMode,
    cloudinaryConfigured: isCloudinaryConfigured(),
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);
router.use("/admin/ai-agent", aiAgentAdminRoutes);
router.use("/admin", adminRoutes);
router.use("/ai-agent", aiAgentPublicRoutes);
router.use("/projects", projectRoutes);
router.use("/skills", skillRoutes);
router.use("/experiences", experienceRoutes);
router.use("/education", educationRoutes);
router.use("/services", serviceRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/messages", messageRoutes);
router.use("/blog", blogRoutes);
router.use("/blog-categories", blogCategoryRoutes);
router.use("/social-links", socialLinkRoutes);
router.use("/site-settings", siteSettingsRoutes);
router.use("/navbar", navbarRoutes);
router.use("/navigation", navigationRoutes);
router.use("/loading-screen", loadingScreenRoutes);
router.use("/appearance", appearanceRoutes);
router.use("/responsive-settings", responsiveSettingsRoutes);
router.use("/integrations", integrationsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/resume", resumeRoutes);

export const apiV1Router = router;
