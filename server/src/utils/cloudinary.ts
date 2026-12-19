import crypto from "node:crypto";
import fs from "node:fs";
import { env } from "../config/env.js";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

export async function uploadToCloudinaryIfConfigured(
  filePath: string,
  resourceType: "image" | "video" | "raw",
  folder = "portfolio-blog"
): Promise<{ url: string; publicId: string } | null> {
  if (!isCloudinaryConfigured()) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");

  const buffer = fs.readFileSync(filePath);
  const blob = new Blob([buffer]);
  const form = new FormData();
  form.append("file", blob);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    env.CLOUDINARY_CLOUD_NAME
  )}/${resourceType}/upload`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Cloudinary upload failed");
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
  };

  if (!data.secure_url) {
    throw new Error("Cloudinary upload did not return secure_url");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id || "",
  };
}

export async function deleteFromCloudinary(publicId: string, resourceType: "raw" | "image" | "video"): Promise<void> {
  if (!isCloudinaryConfigured()) throw new Error("Cloudinary is not configured; remote asset was retained.");
  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `public_id=${publicId}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");
  const form = new FormData();
  form.append("public_id", publicId);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/${resourceType}/destroy`;
  const response = await fetch(endpoint, { method: "POST", body: form });
  if (!response.ok) throw new Error(`Cloudinary deletion failed (${response.status}).`);
  const result = await response.json() as { result?: string };
  if (result.result !== "ok" && result.result !== "not found") throw new Error("Cloudinary did not confirm asset deletion.");
}
