import { SEED_EDUCATION } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { EducationModel } from "./education.model.js";

export const educationRepo = new Repository<Record<string, unknown>>(
  EducationModel,
  "education",
  SEED_EDUCATION
);

export async function listEducation(includeUnpublished = false) {
  return educationRepo.findAll({
    limit: 50,
    filter: includeUnpublished ? {} : { published: true },
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createEducation(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await educationRepo.create(payload);
  await recordActivity("Added Education", "Education", actorEmail, String(created.degree));
  return created;
}

export async function updateEducation(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await educationRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Education entry not found");
  await recordActivity("Updated Education", "Education", actorEmail, String(updated.degree));
  return updated;
}

export async function deleteEducation(id: string, actorEmail?: string) {
  const existing = await educationRepo.findById(id);
  if (!existing) throw new ApiError(404, "Education entry not found");
  await educationRepo.deleteById(id);
  await recordActivity("Deleted Education", "Education", actorEmail, String(existing.degree));
}
