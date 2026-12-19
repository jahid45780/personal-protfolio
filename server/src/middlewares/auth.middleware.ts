import { NextFunction, Request, Response } from "express";
import { verifyAdminJwt } from "../modules/auth/auth.service.js";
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

export async function protect(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  const cookieToken = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith("admin_session="))?.slice("admin_session=".length);
  if ((!authHeader || !authHeader.startsWith("Bearer ")) && !cookieToken) {
    return next(new ApiError(401, "Authentication required. Please sign in."));
  }

  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : decodeURIComponent(cookieToken || "");
  if (!token) {
    return next(new ApiError(401, "Invalid authentication token."));
  }

  const verified = await verifyAdminJwt(token);
  if (!verified) {
    return next(new ApiError(401, "Session expired or invalid. Please sign in again."));
  }

  req.admin = verified;
  next();
}

export async function optionalProtect(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const verified = await verifyAdminJwt(token);
      if (verified) {
        req.admin = verified;
      }
    }
  }
  next();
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
