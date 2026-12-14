import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createSkill,
  deleteSkill,
  listSkills,
  reorderSkills,
  updateSkill,
} from "./skill.service.js";

export const listSkillsController = catchAsync(async (req: Request, res: Response) => {
  const result = await listSkills({
    category: req.query.category as string,
    group: req.query.group as string,
    search: req.query.search as string,
    page: req.query.page as string,
    limit: req.query.limit as string,
    includeUnpublished: false,
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Skills fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const listAdminSkillsController = catchAsync(async (req: Request, res: Response) => {
  const result = await listSkills({
    category: req.query.category as string,
    group: req.query.group as string,
    search: req.query.search as string,
    page: req.query.page as string,
    limit: req.query.limit as string,
    includeUnpublished: true,
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Admin skills fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const createSkillController = catchAsync(async (req: Request, res: Response) => {
  const skill = await createSkill(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, skill, "Skill created"));
});

export const updateSkillController = catchAsync(async (req: Request, res: Response) => {
  const skill = await updateSkill(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, skill, "Skill updated"));
});

export const deleteSkillController = catchAsync(async (req: Request, res: Response) => {
  await deleteSkill(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Skill deleted"));
});

export const reorderSkillsController = catchAsync(async (req: Request, res: Response) => {
  await reorderSkills(req.body.orderedIds, req.admin?.email);
  res.status(200).json(new ApiResponse(200, { reordered: true }, "Skills reordered"));
});
