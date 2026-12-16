import { Request, Response } from "express";
import { isServerlessRuntime } from "../../config/database.js";
import { env } from "../../config/env.js";
import {
  safeUnlink,
  validateUploadedFileSignature,
} from "../../middlewares/upload.middleware.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  isCloudinaryConfigured,
  uploadToCloudinaryIfConfigured,
} from "../../utils/cloudinary.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { deleteUploadedMedia, getActivityLogs, getAdminOverview } from "./admin.service.js";

export async function finalizeUploadedAsset(
  file: Express.Multer.File,
  resourceType: "image" | "video" | "raw"
) {
  const requireRemoteMedia = isServerlessRuntime && env.isProduction;

  if (requireRemoteMedia && !isCloudinaryConfigured()) {
    safeUnlink(file.path);
    throw new ApiError(
      503,
      "Persistent media uploads on serverless production require CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  if (isCloudinaryConfigured() && file.path) {
    try {
      const cloud = await uploadToCloudinaryIfConfigured(file.path, resourceType);
      if (cloud) {
        safeUnlink(file.path);
        return {
          url: cloud.url,
          filename: cloud.publicId || file.filename,
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          storage: "cloudinary" as const,
        };
      }
    } catch (err) {
      if (requireRemoteMedia) {
        safeUnlink(file.path);
        throw new ApiError(
          502,
          err instanceof Error
            ? `Cloud media upload failed: ${err.message}`
            : "Cloud media upload failed"
        );
      }
      // Fallback cleanly to local static uploads on stateful hosts/dev
    }
  }

  return {
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
    storage: "local" as const,
  };
}

export const overviewController = catchAsync(async (_req: Request, res: Response) => {
  const overview = await getAdminOverview();
  res.status(200).json(new ApiResponse(200, overview, "Dashboard overview fetched"));
});

export const activitiesController = catchAsync(async (req: Request, res: Response) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 30)));
  const result = await getActivityLogs(limit);
  res.status(200).json(new ApiResponse(200, result.items, "Activities fetched"));
});

export const uploadMediaController = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Please select an image file to upload.");
  }
  validateUploadedFileSignature(req.file, "image");
  const asset = await finalizeUploadedAsset(req.file, "image");
  await recordActivity("Uploaded Image", "Media", req.admin?.email, req.file.originalname);
  res.status(201).json(new ApiResponse(201, asset, "Image uploaded successfully"));
});

export const uploadBatchMediaController = catchAsync(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[] | undefined) || [];
  if (files.length === 0) {
    throw new ApiError(400, "Please select one or more image files to upload.");
  }
  try {
    for (const file of files) {
      validateUploadedFileSignature(file, "image");
    }
  } catch (err) {
    for (const file of files) {
      safeUnlink(file.path);
    }
    throw err;
  }
  const uploaded = await Promise.all(files.map((file) => finalizeUploadedAsset(file, "image")));
  await recordActivity(
    "Uploaded Photo Batch",
    "Media",
    req.admin?.email,
    `${uploaded.length} images`
  );
  res
    .status(201)
    .json(new ApiResponse(201, { files: uploaded }, `${uploaded.length} images uploaded`));
});

export const uploadVideoMediaController = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Please select an MP4, WebM, MOV, or OGV video file to upload.");
  }
  validateUploadedFileSignature(req.file, "video");
  const asset = await finalizeUploadedAsset(req.file, "video");
  await recordActivity("Uploaded Video", "Media", req.admin?.email, req.file.originalname);
  res.status(201).json(new ApiResponse(201, asset, "Video uploaded successfully"));
});

export const uploadSubtitleController = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Please select a .vtt, .srt, or .txt caption file.");
  }
  validateUploadedFileSignature(req.file, "subtitle");
  const asset = await finalizeUploadedAsset(req.file, "raw");
  await recordActivity("Uploaded Captions", "Media", req.admin?.email, req.file.originalname);
  res.status(201).json(new ApiResponse(201, asset, "Subtitle file uploaded successfully"));
});

export const deleteMediaController = catchAsync(async (req: Request, res: Response) => {
  await deleteUploadedMedia(String(req.params.filename), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Media deleted"));
});
