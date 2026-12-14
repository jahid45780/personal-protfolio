import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { createService, deleteService, listServices, updateService } from "./service.service.js";

export const listServicesController = catchAsync(async (req: Request, res: Response) => {
  const result = await listServices(Boolean(req.admin) || req.query.all === "true");
  res.status(200).json(new ApiResponse(200, result.items, "Services fetched"));
});

export const createServiceController = catchAsync(async (req: Request, res: Response) => {
  const item = await createService(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, item, "Service created"));
});

export const updateServiceController = catchAsync(async (req: Request, res: Response) => {
  const item = await updateService(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Service updated"));
});

export const deleteServiceController = catchAsync(async (req: Request, res: Response) => {
  await deleteService(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Service deleted"));
});
