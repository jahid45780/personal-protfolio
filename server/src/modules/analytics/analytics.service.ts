import { SEED_ANALYTICS } from "../../config/seedData.js";
import { Repository } from "../../utils/createRepository.js";
import { ActivityLogModel, AnalyticsModel } from "./analytics.model.js";

export interface AnalyticsRecord extends Record<string, unknown> {
  date: string;
  views: number;
  uniqueVisitors: number;
  topRoute: string;
}

export interface ActivityRecord extends Record<string, unknown> {
  action: string;
  entity: string;
  actorEmail: string;
  details: string;
}

export const analyticsRepo = new Repository<AnalyticsRecord>(
  AnalyticsModel,
  "analytics",
  SEED_ANALYTICS as AnalyticsRecord[]
);

export const activityRepo = new Repository<ActivityRecord>(
  ActivityLogModel,
  "activities",
  [
    {
      action: "Initialized",
      entity: "Portfolio CMS",
      actorEmail: "system",
      details: "Portfolio content seeded and ready for management",
    },
  ]
);

export async function recordActivity(
  action: string,
  entity: string,
  actorEmail = "admin",
  details = ""
): Promise<void> {
  try {
    await activityRepo.create({ action, entity, actorEmail, details });
  } catch {
    // Non-blocking activity audit
  }
}

export async function trackPageView(route: string): Promise<{ date: string; views: number }> {
  const now = new Date();
  const monthKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const existing = await analyticsRepo.findOne({ date: monthKey });
  if (!existing) {
    const created = await analyticsRepo.create({
      date: monthKey,
      views: 1,
      uniqueVisitors: 1,
      topRoute: route,
    });
    return { date: created.date, views: created.views };
  }

  const nextViews = Number(existing.views || 0) + 1;
  const nextUnique = Number(existing.uniqueVisitors || 0) + (nextViews % 2 === 0 ? 1 : 0);
  await analyticsRepo.updateById(existing._id, {
    views: nextViews,
    uniqueVisitors: nextUnique,
    topRoute: route || existing.topRoute,
  });
  return { date: monthKey, views: nextViews };
}

export async function getAnalyticsSummary() {
  const result = await analyticsRepo.findAll({
    limit: 12,
    sortBy: "date",
    sortOrder: "asc",
  });
  const totalViews = result.items.reduce((sum, item) => sum + Number(item.views || 0), 0);
  const totalUniqueVisitors = result.items.reduce(
    (sum, item) => sum + Number(item.uniqueVisitors || 0),
    0
  );

  return {
    totalViews,
    totalUniqueVisitors,
    monthlySeries: result.items,
  };
}
