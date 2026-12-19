import { Request, Response } from "express";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { resolveSafeUploadPath, safeUnlink, validateUploadedFileSignature } from "../../middlewares/upload.middleware.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { finalizeUploadedAsset } from "../admin/admin.controller.js";
import { deleteResumeFormat, getActiveResume, updateResume } from "./resume.service.js";

export const getResumeController = catchAsync(async (_req: Request, res: Response) => {
  const resume = await getActiveResume();
  res.status(200).json(new ApiResponse(200, resume, "Resume fetched"));
});

export const updateResumeController = catchAsync(async (req: Request, res: Response) => {
  const current = await getActiveResume();
  const preference = req.body.downloadPreference;
  if (preference === "pdf" && !current.pdf && !current.fileUrl) throw new ApiError(400, "Upload a PDF before selecting PDF only.");
  if (preference === "docx" && !current.docx) throw new ApiError(400, "Upload a DOCX before selecting DOCX only.");
  if (preference === "both" && (!current.docx || (!current.pdf && !current.fileUrl))) throw new ApiError(400, "Upload both PDF and DOCX before selecting both formats.");
  const resume = await updateResume(req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, resume, "Resume updated"));
});

export const uploadResumeController = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach a PDF or DOCX resume to upload.");
  }
  const ext = path.extname(req.file.originalname).toLowerCase();
  const format = ext === ".pdf" ? "pdf" : ext === ".docx" ? "docx" : null;
  if (!format) { safeUnlink(req.file.path); throw new ApiError(400, "Unsupported resume format."); }
  validateUploadedFileSignature(req.file, format);
  const asset = await finalizeUploadedAsset(req.file, "raw");
  const current = await getActiveResume();
  const prior = (current[format] || (format === "pdf" && current.fileUrl ? { url: current.fileUrl, publicId: "", fileName: current.fileName } : null)) as { url?: string; publicId?: string; storage?: string } | null;
  const next = {
    url: asset.url, publicId: asset.filename, fileName: req.file.originalname,
    fileSize: req.file.size, uploadedAt: new Date().toISOString(), storage: asset.storage,
  };
  const legacyPatch = format === "pdf" ? { fileUrl: asset.url, fileName: req.file.originalname, title: req.body.title || req.file.originalname.replace(/\.pdf$/i, "") } : {};
  let resume;
  try {
    resume = await updateResume({ ...legacyPatch, [format]: next }, req.admin?.email);
  } catch (error) {
    if (asset.storage === "local") safeUnlink(req.file.path);
    throw error;
  }
  if (prior?.url && prior.url !== asset.url) {
    try { await removeResumeAsset(prior); }
    catch (error) { console.error("[Resume] Previous file cleanup failed after replacement", error); }
  }
  res.status(200).json(new ApiResponse(200, resume, `${format.toUpperCase()} resume uploaded`));
});

export const deleteResumeController = catchAsync(async (req: Request, res: Response) => {
  const format = req.params.format;
  if (format !== "pdf" && format !== "docx") throw new ApiError(400, "Unsupported resume format.");
  const current = await getActiveResume();
  const old = (current[format] || (format === "pdf" && current.fileUrl ? { url: current.fileUrl, publicId: "", storage: "local" } : null)) as { url?: string; publicId?: string; storage?: string } | null;
  const resume = await deleteResumeFormat(format, req.admin?.email);
  if (old?.url) {
    try { await removeResumeAsset(old); }
    catch (error) { console.error(`[Resume] ${format.toUpperCase()} storage cleanup failed`, error); }
  }
  res.status(200).json(new ApiResponse(200, resume, `${format.toUpperCase()} resume removed`));
});

async function removeResumeAsset(asset: { url?: string; publicId?: string; storage?: string }): Promise<void> {
  if (!asset.url) return;
  if (asset.url.startsWith("/uploads/")) {
    const safePath = resolveSafeUploadPath(path.basename(asset.url));
    if (safePath) safeUnlink(safePath);
    return;
  }
  if (asset.storage === "cloudinary" && asset.publicId) {
    const { deleteFromCloudinary } = await import("../../utils/cloudinary.js");
    await deleteFromCloudinary(asset.publicId, "raw");
  }
}

export const downloadResumeController = catchAsync(async (req: Request, res: Response) => {
  const resume = await getActiveResume();
  const preference = resume.downloadPreference || "pdf";
  const format = req.params.format || (preference === "both" ? "" : preference);
  if (format !== "pdf" && format !== "docx") throw new ApiError(400, "Choose PDF or DOCX to download.");
  const file = (resume[format] || (format === "pdf" && resume.fileUrl ? { url: resume.fileUrl, fileName: resume.fileName } : null)) as { url?: string; fileName?: string } | null;
  if (!file?.url) throw new ApiError(404, `The ${format.toUpperCase()} resume is not available.`);
  const filename = format === "pdf" ? "MD-Jahid-Hossain-Resume.pdf" : "MD-Jahid-Hossain-Resume.docx";
  const contentType = format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  let data: Buffer;
  if (file.url.startsWith("/uploads/")) {
    const safe = resolveSafeUploadPath(path.basename(file.url));
    if (!safe) throw new ApiError(404, "Resume file URL is invalid.");
    try { data = await readFile(safe); }
    catch { throw new ApiError(404, "Resume file is missing."); }
  } else if (file.url.startsWith("/")) {
    const localName = path.basename(file.url);
    const localPath = path.resolve(process.cwd(), "public", localName);
    if (!localName || localName !== file.url.slice(1) || !localPath.startsWith(path.resolve(process.cwd(), "public") + path.sep)) {
      throw new ApiError(404, "Resume file URL is invalid.");
    }
    try { data = await readFile(localPath); }
    catch { throw new ApiError(404, "Resume file is missing."); }
  } else {
    let external: URL;
    try { external = new URL(file.url); } catch { throw new ApiError(404, "Resume file URL is invalid."); }
    if (external.protocol !== "https:") throw new ApiError(404, "Resume file URL is invalid.");
    if (!external.hostname.endsWith("cloudinary.com")) throw new ApiError(404, "Resume storage URL is not supported.");
    let response: Awaited<ReturnType<typeof fetch>>;
    try { response = await fetch(external, { redirect: "error", signal: AbortSignal.timeout(15000) }); }
    catch { throw new ApiError(502, "Resume storage is temporarily unavailable."); }
    if (!response.ok) throw new ApiError(502, "Resume storage is temporarily unavailable.");
    const upstreamType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (upstreamType && upstreamType !== contentType && upstreamType !== "application/octet-stream") {
      throw new ApiError(502, `Resume storage returned an invalid ${format.toUpperCase()} file.`);
    }
    try { data = Buffer.from(await response.arrayBuffer()); }
    catch { throw new ApiError(502, "Resume storage returned an empty or unreadable file."); }
  }
  if (!data.length) throw new ApiError(502, "The stored resume file is empty.");
  const isPdf = data.subarray(0, 5).toString("ascii") === "%PDF-";
  const isDocx = data.length >= 4 && data[0] === 0x50 && data[1] === 0x4b && [0x03, 0x05, 0x07].includes(data[2]) && [0x04, 0x06, 0x08].includes(data[3]);
  if ((format === "pdf" && !isPdf) || (format === "docx" && !isDocx)) {
    throw new ApiError(502, `The stored ${format.toUpperCase()} resume is invalid.`);
  }
  res.status(200);
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
  res.setHeader("Content-Length", String(data.length));
  return res.end(data);
});
