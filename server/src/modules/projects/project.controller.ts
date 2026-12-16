import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  reorderProjects,
  updateProject,
} from "./project.service.js";

export const listPublicProjectsController = catchAsync(async (req: Request, res: Response) => {
  const result = await listProjects({
    page: req.query.page as string,
    limit: req.query.limit as string,
    type: req.query.type as string,
    featured: req.query.featured as string,
    search: req.query.search as string,
    includeUnpublished: Boolean(req.admin),
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Projects fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const listAdminProjectsController = catchAsync(async (req: Request, res: Response) => {
  const result = await listProjects({
    page: req.query.page as string,
    limit: req.query.limit as string,
    type: req.query.type as string,
    featured: req.query.featured as string,
    published: req.query.published as string,
    search: req.query.search as string,
    includeUnpublished: true,
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Projects fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const getProjectController = catchAsync(async (req: Request, res: Response) => {
  const project = await getProjectById(String(req.params.id), Boolean(req.admin));
  res.status(200).json(new ApiResponse(200, project, "Project fetched"));
});

export const createProjectController = catchAsync(async (req: Request, res: Response) => {
  const project = await createProject(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, project, "Project created successfully"));
});

export const updateProjectController = catchAsync(async (req: Request, res: Response) => {
  const project = await updateProject(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, project, "Project updated successfully"));
});

export const deleteProjectController = catchAsync(async (req: Request, res: Response) => {
  await deleteProject(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Project deleted successfully"));
});

export const reorderProjectsController = catchAsync(async (req: Request, res: Response) => {
  const { orderedIds } = req.body as { orderedIds: string[] };
  await reorderProjects(orderedIds, req.admin?.email);
  res.status(200).json(new ApiResponse(200, { reordered: true }, "Project order updated"));
});
