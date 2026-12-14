import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { IAdmin, SanitizedAdmin } from "./auth.interface.js";
import { AdminModel } from "./auth.model.js";

const adminRepo = new Repository<Record<string, unknown>>(AdminModel, "admins", []);

function sanitizeAdmin(admin: Record<string, unknown>): SanitizedAdmin {
  return {
    _id: String(admin._id),
    name: String(admin.name),
    email: String(admin.email),
    role: (admin.role as "admin" | "superadmin") || "superadmin",
    isActive: Boolean(admin.isActive ?? true),
    lastLoginAt: (admin.lastLoginAt as string | null) ?? null,
    createdAt: admin.createdAt ? String(admin.createdAt) : undefined,
  };
}

function signToken(admin: SanitizedAdmin): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign(
    {
      sub: admin._id,
      email: admin.email,
      role: admin.role,
      name: admin.name,
    },
    env.JWT_SECRET,
    options
  );
}

export async function getSetupStatus(): Promise<{ needsSetup: boolean; requiresSetupCode: boolean }> {
  const count = await adminRepo.count();
  return {
    needsSetup: count === 0,
    requiresSetupCode: Boolean(env.ADMIN_SETUP_CODE),
  };
}

export async function setupInitialAdmin(input: {
  name: string;
  email: string;
  password: string;
  setupCode?: string;
}): Promise<{ admin: SanitizedAdmin; token: string }> {
  const existingCount = await adminRepo.count();
  if (existingCount > 0) {
    throw new ApiError(
      403,
      "Initial administrator account is already configured. Public registration is disabled."
    );
  }

  if (env.ADMIN_SETUP_CODE && input.setupCode !== env.ADMIN_SETUP_CODE) {
    throw new ApiError(403, "Invalid setup verification code.");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const now = new Date().toISOString();
  const created = await adminRepo.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: "superadmin",
    isActive: true,
    lastLoginAt: now,
  } as Partial<IAdmin>);

  const admin = sanitizeAdmin(created);
  const token = signToken(admin);
  await recordActivity("Initial Admin Setup", "Auth", admin.email, "Administrator claimed workspace");
  return { admin, token };
}

export async function loginAdmin(input: {
  email: string;
  password: string;
}): Promise<{ admin: SanitizedAdmin; token: string }> {
  const existing = await adminRepo.findOne({ email: input.email.toLowerCase() });
  if (!existing) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (existing.isActive === false) {
    throw new ApiError(403, "This administrator account is disabled.");
  }

  const valid = await bcrypt.compare(input.password, String(existing.passwordHash));
  if (!valid) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const now = new Date().toISOString();
  await adminRepo.updateById(String(existing._id), { lastLoginAt: now });

  const admin = sanitizeAdmin({ ...existing, lastLoginAt: now });
  const token = signToken(admin);
  await recordActivity("Admin Sign In", "Auth", admin.email, "Authenticated session started");
  return { admin, token };
}

export async function getAdminProfile(adminId: string): Promise<SanitizedAdmin> {
  const found = await adminRepo.findById(adminId);
  if (!found) {
    throw new ApiError(404, "Administrator account not found.");
  }
  return sanitizeAdmin(found);
}

export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const found = await adminRepo.findById(adminId);
  if (!found) {
    throw new ApiError(404, "Administrator account not found.");
  }
  const matches = await bcrypt.compare(currentPassword, String(found.passwordHash));
  if (!matches) {
    throw new ApiError(400, "Current password is incorrect.");
  }
  const nextHash = await bcrypt.hash(newPassword, 12);
  await adminRepo.updateById(adminId, { passwordHash: nextHash });
  await recordActivity("Password Updated", "Auth", String(found.email), "Admin changed password");
}
