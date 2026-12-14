import { SEED_SERVICES } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { ServiceModel } from "./service.model.js";

export const serviceRepo = new Repository<Record<string, unknown>>(
  ServiceModel,
  "services",
  SEED_SERVICES
);

export async function listServices(includeUnpublished = false) {
  return serviceRepo.findAll({
    limit: 50,
    filter: includeUnpublished ? {} : { published: true },
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createService(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await serviceRepo.create(payload);
  await recordActivity("Added Service", "Services", actorEmail, String(created.title));
  return created;
}

export async function updateService(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await serviceRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Service not found");
  await recordActivity("Updated Service", "Services", actorEmail, String(updated.title));
  return updated;
}

export async function deleteService(id: string, actorEmail?: string) {
  const existing = await serviceRepo.findById(id);
  if (!existing) throw new ApiError(404, "Service not found");
  await serviceRepo.deleteById(id);
  await recordActivity("Deleted Service", "Services", actorEmail, String(existing.title));
}
