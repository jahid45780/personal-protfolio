import { SEED_PROJECTS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { ProjectModel } from "./project.model.js";

export const projectRepo = new Repository<Record<string, unknown>>(
  ProjectModel,
  "projects",
  SEED_PROJECTS
);

export async function listProjects(query: {
  page?: string;
  limit?: string;
  type?: string;
  featured?: string;
  published?: string;
  search?: string;
  includeUnpublished?: boolean;
}) {
  const filter: Record<string, unknown> = {};
  if (query.type && query.type !== "all") {
    filter.type = query.type;
  }
  if (query.featured === "true") {
    filter.featured = true;
  }
  if (!query.includeUnpublished) {
    filter.published = true;
  } else if (query.published === "true" || query.published === "false") {
    filter.published = query.published === "true";
  }

  return projectRepo.findAll({
    page: Number(query.page || 1),
    limit: Number(query.limit || 50),
    search: query.search,
    searchFields: ["title", "description", "tags"],
    filter,
    sortBy: "order",
    sortOrder: "asc",
  });
}

export async function getProjectById(id: string, includeUnpublished = false) {
  const project = await projectRepo.findById(id);
  if (!project || (!includeUnpublished && project.published === false)) {
    throw new ApiError(404, "Project not found");
  }
  return project;
}

export async function createProject(payload: Record<string, unknown>, actorEmail?: string) {
  const created = await projectRepo.create(payload);
  await recordActivity("Created Project", "Projects", actorEmail, String(created.title));
  return created;
}

export async function updateProject(
  id: string,
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const updated = await projectRepo.updateById(id, payload);
  if (!updated) {
    throw new ApiError(404, "Project not found");
  }
  await recordActivity("Updated Project", "Projects", actorEmail, String(updated.title));
  return updated;
}

export async function deleteProject(id: string, actorEmail?: string) {
  const existing = await projectRepo.findById(id);
  if (!existing) {
    throw new ApiError(404, "Project not found");
  }
  await projectRepo.deleteById(id);
  await recordActivity("Deleted Project", "Projects", actorEmail, String(existing.title));
}

export async function reorderProjects(orderedIds: string[], actorEmail?: string) {
  await Promise.all(
    orderedIds.map((id, index) => projectRepo.updateById(id, { order: index + 1 }))
  );
  await recordActivity("Reordered Projects", "Projects", actorEmail, `${orderedIds.length} items`);
}
