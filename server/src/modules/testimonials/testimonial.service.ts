import { SEED_TESTIMONIALS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { TestimonialModel } from "./testimonial.model.js";

export const testimonialRepo = new Repository<Record<string, unknown>>(
  TestimonialModel,
  "testimonials",
  SEED_TESTIMONIALS
);

export async function listTestimonials(includeAll = false) {
  return testimonialRepo.findAll({
    limit: 50,
    filter: includeAll ? {} : { status: "approved" },
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function createTestimonial(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await testimonialRepo.create(payload);
  await recordActivity("Added Testimonial", "Testimonials", actorEmail, String(created.name));
  return created;
}

export async function updateTestimonial(id: string, payload: Record<string, unknown>, actorEmail?: string) {
  const updated = await testimonialRepo.updateById(id, payload);
  if (!updated) throw new ApiError(404, "Testimonial not found");
  await recordActivity("Updated Testimonial", "Testimonials", actorEmail, String(updated.name));
  return updated;
}

export async function deleteTestimonial(id: string, actorEmail?: string) {
  const existing = await testimonialRepo.findById(id);
  if (!existing) throw new ApiError(404, "Testimonial not found");
  await testimonialRepo.deleteById(id);
  await recordActivity("Deleted Testimonial", "Testimonials", actorEmail, String(existing.name));
}
