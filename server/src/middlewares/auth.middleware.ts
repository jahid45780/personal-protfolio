import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export interface JwtAdminPayload {
  sub: string;
  email: string;
  role: "admin" | "superadmin";
  name: string;
  tokenVersion?: number;
}

declare global {
  namespace Express {
    interface Request {
      admin?: JwtAdminPayload;
    }
  }
}

export function protect(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authentication required. Please sign in."));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new ApiError(401, "Invalid authentication token."));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtAdminPayload;
    if (!decoded || !decoded.sub || !decoded.role) {
      return next(new ApiError(401, "Invalid authentication payload."));
    }
    req.admin = decoded;
    next();
  } catch {
    next(new ApiError(401, "Session expired or invalid. Please sign in again."));
  }
}

export function requireRole(...roles: Array<"admin" | "superadmin">) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.admin) {
      return next(new ApiError(401, "Authentication required."));
    }
    if (!roles.includes(req.admin.role)) {
      return next(new ApiError(403, "You do not have permission to perform this action."));
    }
    next();
  };
}
