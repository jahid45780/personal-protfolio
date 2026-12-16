import type { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import type { AiKnowledgeCategory } from "./aiAgent.interface.js";
import * as aiAgentService from "./aiAgent.service.js";

export const getPublicConfig = catchAsync(async (_req: Request, res: Response) => {
  const data = await aiAgentService.getPublicAiAgentConfig();
  res.status(200).json(new ApiResponse(200, data, "AI Agent configuration loaded"));
});

export const postChat = catchAsync(async (req: Request, res: Response) => {
  const clientIp =
    (req.ip || req.headers["x-forwarded-for"] || "unknown").toString().split(",")[0].trim();

  const data = await aiAgentService.chatWithAiAgent({
    message: req.body.message,
    sessionId: req.body.sessionId,
    history: req.body.history,
    clientIp,
  });

  res.status(200).json(new ApiResponse(200, data, "AI response generated"));
});

export const getAdminSettings = catchAsync(async (_req: Request, res: Response) => {
  const data = await aiAgentService.getAdminAiAgentSettings();
  res.status(200).json(new ApiResponse(200, data, "Admin AI settings loaded"));
});

export const putAdminSettings = catchAsync(async (req: Request, res: Response) => {
  const data = await aiAgentService.updateAiAgentSettings(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, data, "AI Agent settings updated"));
});

export const getAdminKnowledge = catchAsync(async (req: Request, res: Response) => {
  const category = req.query.category as AiKnowledgeCategory | undefined;
  const data = await aiAgentService.listAdminKnowledge(category);
  res.status(200).json(new ApiResponse(200, data, "AI knowledge entries fetched"));
});

export const postAdminKnowledge = catchAsync(async (req: Request, res: Response) => {
  const data = await aiAgentService.createKnowledgeEntry(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, data, "AI knowledge entry created"));
});

export const putAdminKnowledge = catchAsync(async (req: Request, res: Response) => {
  const data = await aiAgentService.updateKnowledgeEntry(
    String(req.params.id),
    req.body,
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, data, "AI knowledge entry updated"));
});

export const deleteAdminKnowledge = catchAsync(async (req: Request, res: Response) => {
  await aiAgentService.deleteKnowledgeEntry(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, null, "AI knowledge entry deleted"));
});

export const getAdminAnalytics = catchAsync(async (_req: Request, res: Response) => {
  const data = await aiAgentService.getAdminAiAnalytics();
  res.status(200).json(new ApiResponse(200, data, "AI analytics loaded"));
});

export const getAdminConversations = catchAsync(async (_req: Request, res: Response) => {
  const data = await aiAgentService.listAdminConversations();
  res.status(200).json(new ApiResponse(200, data, "AI conversations fetched"));
});

export const deleteAdminConversation = catchAsync(async (req: Request, res: Response) => {
  await aiAgentService.deleteAdminConversation(
    String(req.params.id),
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, null, "Conversation deleted"));
});

export const clearAdminConversations = catchAsync(async (req: Request, res: Response) => {
  await aiAgentService.clearAllConversations(req.admin?.email);
  res.status(200).json(new ApiResponse(200, null, "All conversations cleared"));
});
