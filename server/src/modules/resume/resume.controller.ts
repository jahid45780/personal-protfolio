import { Request, Response } from "express";
import { validateUploadedFileSignature } from "../../middlewares/upload.middleware.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { finalizeUploadedAsset } from "../admin/admin.controller.js";
import { getActiveResume, updateResume } from "./resume.service.js";

export const getResumeController = catchAsync(async (_req: Request, res: Response) => {
  const resume = await getActiveResume();
  res.status(200).json(new ApiResponse(200, resume, "Resume fetched"));
});

export const updateResumeController = catchAsync(async (req: Request, res: Response) => {
  const resume = await updateResume(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, resume, "Resume updated"));
});

export const uploadResumeController = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach a PDF file to upload.");
  }
  validateUploadedFileSignature(req.file, "pdf");
  const asset = await finalizeUploadedAsset(req.file, "raw");
  const resume = await updateResume(
    {
      fileUrl: asset.url,
      fileName: req.file.originalname,
      title: req.body.title || req.file.originalname.replace(/\.pdf$/i, ""),
    },
    req.admin?.email
  );
  res.status(200).json(new ApiResponse(200, resume, "Resume PDF uploaded"));
});
