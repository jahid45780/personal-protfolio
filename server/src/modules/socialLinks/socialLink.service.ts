import { SEED_SOCIAL_LINKS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { SocialLinkModel } from "./socialLink.model.js";

export const socialLinkRepo = new Repository<Record<string, unknown>>(
  SocialLinkModel,
  "socialLinks",
  SEED_SOCIAL_LINKS
);

export async function listSocialLinks(includeHidden = false) {
  return socialLinkRepo.findAll({
    limit: 50,
    filter: includeHidden ? {} : { visible: true },
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createSocialLink(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await socialLinkRepo.create(payload);
  await recordActivity("Added Social Link", "Social Links", actorEmail, String(created.platform));
  return created;
}

export async function updateSocialLink(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await socialLinkRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Social link not found");
  await recordActivity("Updated Social Link", "Social Links", actorEmail, String(updated.platform));
  return updated;
}

export async function deleteSocialLink(id: string, actorEmail?: string) {
  const existing = await socialLinkRepo.findById(id);
  if (!existing) throw new ApiError(404, "Social link not found");
  await socialLinkRepo.deleteById(id);
  await recordActivity("Deleted Social Link", "Social Links", actorEmail, String(existing.platform));
}
