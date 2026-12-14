import mongoose, { Schema } from "mongoose";

const analyticsSchema = new Schema(
  {
    date: { type: String, required: true, unique: true, index: true }, // YYYY-MM
    views: { type: Number, default: 0, min: 0 },
    uniqueVisitors: { type: Number, default: 0, min: 0 },
    topRoute: { type: String, default: "/" },
    routeHits: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

const activityLogSchema = new Schema(
  {
    action: { type: String, required: true, trim: true },
    entity: { type: String, required: true, trim: true },
    actorEmail: { type: String, default: "system" },
    details: { type: String, default: "" },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export const AnalyticsModel =
  mongoose.models.Analytics || mongoose.model("Analytics", analyticsSchema);
export const ActivityLogModel =
  mongoose.models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);
