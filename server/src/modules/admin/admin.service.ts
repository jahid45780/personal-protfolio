import fs from "node:fs";
import { resolveSafeUploadPath } from "../../middlewares/upload.middleware.js";
import { ApiError } from "../../utils/ApiError.js";
import { activityRepo, getAnalyticsSummary, recordActivity } from "../analytics/analytics.service.js";
import { blogRepo } from "../blog/blog.service.js";
import { messageRepo } from "../messages/message.service.js";
import { projectRepo } from "../projects/project.service.js";
import { serviceRepo } from "../services/service.service.js";
import { skillRepo } from "../skills/skill.service.js";
import { testimonialRepo } from "../testimonials/testimonial.service.js";

export async function getAdminOverview() {
  const [
    analytics,
    totalProjects,
    totalSkills,
    totalMessages,
    unreadMessages,
    totalBlogPosts,
    totalServices,
    totalTestimonials,
    recentActivities,
    recentMessages,
  ] = await Promise.all([
    getAnalyticsSummary(),
    projectRepo.count(),
    skillRepo.count(),
    messageRepo.count(),
    messageRepo.count({ status: "unread" }),
    blogRepo.count(),
    serviceRepo.count(),
    testimonialRepo.count(),
    activityRepo.findAll({ limit: 8, sortBy: "createdAt", sortOrder: "desc" }),
    messageRepo.findAll({ limit: 5, sortBy: "createdAt", sortOrder: "desc" }),
  ]);

  return {
    stats: {
      totalViews: analytics.totalViews,
      uniqueVisitors: analytics.totalUniqueVisitors,
      totalProjects,
      totalSkills,
      totalMessages,
      unreadMessages,
      totalBlogPosts,
      totalServices,
      totalTestimonials,
    },
    monthlyTraffic: analytics.monthlySeries,
    recentActivities: recentActivities.items,
    recentMessages: recentMessages.items,
  };
}

export async function getActivityLogs(limit = 30) {
  return activityRepo.findAll({ limit, sortBy: "createdAt", sortOrder: "desc" });
}

export async function deleteUploadedMedia(filename: string, actorEmail?: string) {
  const resolved = resolveSafeUploadPath(filename);
  if (!resolved) {
    throw new ApiError(400, "Invalid media filename");
  }
  if (!fs.existsSync(resolved)) {
    throw new ApiError(404, "Uploaded file not found");
  }
  fs.unlinkSync(resolved);
  await recordActivity("Deleted Media", "Media", actorEmail, filename);
}
