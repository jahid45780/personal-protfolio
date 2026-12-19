import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { env } from "../../config/env.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { recordActivity } from "../analytics/analytics.service.js";
import {
  changeAdminPassword,
  getAdminProfile,
  getSetupStatus,
  loginAdmin,
  revokeAdminTokens,
  setupInitialAdmin,
} from "./auth.service.js";

export const setupStatusController = catchAsync(async (_req: Request, res: Response) => {
  const status = await getSetupStatus();
  res.status(200).json(new ApiResponse(200, status, "Setup status retrieved"));
});

export const setupAdminController = catchAsync(async (req: Request, res: Response) => {
  const data = await setupInitialAdmin(req.body);
  setAdminCookie(res, data.token);
  res.status(201).json(new ApiResponse(201, data, "Administrator account created successfully"));
});

export const loginController = catchAsync(async (req: Request, res: Response) => {
  const data = await loginAdmin(req.body);
  setAdminCookie(res, data.token);
  res.status(200).json(new ApiResponse(200, data, "Signed in successfully"));
});

export const logoutController = catchAsync(async (req: Request, res: Response) => {
  if (req.admin) {
    await revokeAdminTokens(req.admin.sub);
    await recordActivity("Admin Sign Out", "Auth", req.admin.email, "Signed out and revoked session tokens");
  }
  res.clearCookie("admin_session", { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/" });
  res.status(200).json(new ApiResponse(200, { loggedOut: true }, "Signed out successfully"));
});

function setAdminCookie(res: Response, token: string): void {
  res.cookie("admin_session", token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const meController = catchAsync(async (req: Request, res: Response) => {
  const admin = await getAdminProfile(req.admin!.sub);
  res.status(200).json(new ApiResponse(200, admin, "Profile retrieved"));
});

export const changePasswordController = catchAsync(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };
  await changeAdminPassword(req.admin!.sub, currentPassword, newPassword);
  res.status(200).json(new ApiResponse(200, { updated: true }, "Password updated successfully"));
});
