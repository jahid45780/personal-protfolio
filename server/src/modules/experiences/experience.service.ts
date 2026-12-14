import { SEED_EXPERIENCES } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { ExperienceModel } from "./experience.model.js";

export const experienceRepo = new Repository<Record<string, unknown>>(
  ExperienceModel,
  "experiences",
  SEED_EXPERIENCES
);

export async function listExperiences(includeUnpublished = false) {
  return experienceRepo.findAll({
    limit: 50,
    filter: includeUnpublished ? {} : { published: true },
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createExperience(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await experienceRepo.create(payload);
  await recordActivity("Added Experience", "Experience", actorEmail, `${created.title} at ${created.company}`);
  return created;
}

export async function updateExperience(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await experienceRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Experience entry not found");
  await recordActivity("Updated Experience", "Experience", actorEmail, String(updated.title));
  return updated;
}

export async function deleteExperience(id: string, actorEmail?: string) {
  const existing = await experienceRepo.findById(id);
  if (!existing) throw new ApiError(404, "Experience entry not found");
  await experienceRepo.deleteById(id);
  await recordActivity("Deleted Experience", "Experience", actorEmail, String(existing.title));
}

export async function reorderExperiences(orderedIds: string[], actorEmail?: string) {
  await Promise.all(
    orderedIds.map((id, index) => experienceRepo.updateById(id, { order: index + 1 }))
  );
  await recordActivity("Reordered Experiences", "Experience", actorEmail, `${orderedIds.length} items`);
}
