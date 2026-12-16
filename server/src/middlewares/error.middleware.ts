import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  let statusCode = 500;
  let message = "Internal server error";
  let details: unknown = undefined;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation error";
    details = err.flatten().fieldErrors;
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Uploaded file exceeds maximum allowed size" : err.message;
  } else if (err && typeof err === "object") {
    const e = err as { name?: string; code?: number; message?: string };
    if (e.name === "CastError") {
      statusCode = 400;
      message = "Invalid resource identifier";
    } else if (e.code === 11000) {
      statusCode = 409;
      message = "Duplicate record already exists";
    } else if (e.name === "ValidationError") {
      statusCode = 400;
      message = e.message || "Database validation error";
    } else if (!env.isProduction && e.message) {
      message = e.message;
    }
  }

  if (statusCode >= 500) {
    console.error("[API Error]", env.isProduction ? (err instanceof Error ? err.message : "Unhandled server error") : err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(details ? { details } : {}),
  });
}
