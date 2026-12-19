import { SEED_RESUME } from "../../config/seedData.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { ResumeModel } from "./resume.model.js";

export const resumeRepo = new Repository<Record<string, unknown>>(
  ResumeModel,
  "resume",
  SEED_RESUME
);

export async function getActiveResume() {
  const existing = await resumeRepo.findOne({ isActive: true });
  if (existing) return existing;
  return resumeRepo.upsertOne({ isActive: true }, SEED_RESUME[0]);
}

export async function updateResume(payload: Record<string, unknown>, actorEmail?: string) {
  const current = await getActiveResume();
  const updated = await resumeRepo.updateById(String(current._id), {
    ...payload,
    isActive: true,
  });
  await recordActivity("Updated Resume", "Resume", actorEmail, String(payload.fileName || current.fileName));
  return updated;
}

export async function deleteResumeFormat(format: "pdf" | "docx", actorEmail?: string) {
  const current = await getActiveResume();
  const updated = await resumeRepo.updateById(String(current._id), { [format]: null } as Record<string, unknown>);
  await recordActivity("Deleted Resume Format", "Resume", actorEmail, format.toUpperCase());
  return updated;
}
