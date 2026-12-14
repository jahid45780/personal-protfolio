import { SEED_SKILLS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { SkillModel } from "./skill.model.js";

export const skillRepo = new Repository<Record<string, unknown>>(
  SkillModel,
  "skills",
  SEED_SKILLS
);

export async function listSkills(query: {
  category?: string;
  group?: string;
  search?: string;
  page?: string;
  limit?: string;
  includeUnpublished?: boolean;
}) {
  const filter: Record<string, unknown> = {};
  if (query.category && query.category !== "all") {
    filter.category = query.category;
  }
  if (query.group && (query.group === "technical" || query.group === "business")) {
    filter.group = query.group;
  }
  if (!query.includeUnpublished) {
    filter.published = true;
  }
  return skillRepo.findAll({
    page: Number(query.page || 1),
    limit: Number(query.limit || 100),
    search: query.search,
    searchFields: ["name", "category", "description"],
    filter,
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createSkill(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await skillRepo.create(payload);
  await recordActivity("Added Skill", "Skills", actorEmail, String(created.name));
  return created;
}

export async function updateSkill(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await skillRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Skill not found");
  await recordActivity("Updated Skill", "Skills", actorEmail, String(updated.name));
  return updated;
}

export async function deleteSkill(id: string, actorEmail?: string) {
  const existing = await skillRepo.findById(id);
  if (!existing) throw new ApiError(404, "Skill not found");
  await skillRepo.deleteById(id);
  await recordActivity("Deleted Skill", "Skills", actorEmail, String(existing.name));
}

export async function reorderSkills(orderedIds: string[], actorEmail?: string) {
  await Promise.all(
    orderedIds.map((id, index) => skillRepo.updateById(id, { order: index + 1 }))
  );
  await recordActivity("Reordered Skills", "Skills", actorEmail, `${orderedIds.length} items`);
}
