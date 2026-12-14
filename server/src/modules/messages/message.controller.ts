import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessageStatus,
} from "./message.service.js";

export const createMessageController = catchAsync(async (req: Request, res: Response) => {
  const item = await createMessage(req.body);
  res.status(201).json(new ApiResponse(201, item, "Message received successfully"));
});

export const listMessagesController = catchAsync(async (req: Request, res: Response) => {
  const result = await listMessages({
    page: req.query.page as string,
    limit: req.query.limit as string,
    status: req.query.status as string,
    search: req.query.search as string,
  });
  res.status(200).json(
    new ApiResponse(200, result.items, "Messages fetched", {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    })
  );
});

export const updateMessageStatusController = catchAsync(async (req: Request, res: Response) => {
  const { status } = req.body as { status: string };
  const item = await updateMessageStatus(String(req.params.id), status, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Message status updated"));
});

export const deleteMessageController = catchAsync(async (req: Request, res: Response) => {
  await deleteMessage(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Message deleted"));
});
