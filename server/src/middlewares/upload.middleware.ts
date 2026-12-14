import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

export const UPLOAD_DIR = path.resolve(process.cwd(), "server/uploads");

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

const VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
  "application/octet-stream",
]);

const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".ogv"]);

const SUBTITLE_MIME_TYPES = new Set([
  "text/vtt",
  "text/plain",
  "application/x-subrip",
  "application/octet-stream",
]);

const SUBTITLE_EXTS = new Set([".vtt", ".srt", ".txt"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadDir();
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    let safePrefix = "media";
    if (file.fieldname === "resume") safePrefix = "resume";
    else if (VIDEO_EXTS.has(ext)) safePrefix = "video";
    else if (SUBTITLE_EXTS.has(ext)) safePrefix = "subtitle";
    const unique = `${safePrefix}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    cb(null, unique);
  },
});

export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!IMAGE_MIME_TYPES.has(file.mimetype) || !IMAGE_EXTS.has(ext)) {
      return cb(new ApiError(400, "Only JPG, PNG, WebP, and GIF images up to 5MB are allowed."));
    }
    cb(null, true);
  },
});

export const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!VIDEO_EXTS.has(ext) || !VIDEO_MIME_TYPES.has(file.mimetype)) {
      return cb(new ApiError(400, "Only MP4, WebM, MOV, and OGV video files up to 100MB are allowed."));
    }
    cb(null, true);
  },
});

export const uploadSubtitle = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!SUBTITLE_EXTS.has(ext) || !SUBTITLE_MIME_TYPES.has(file.mimetype)) {
      return cb(new ApiError(400, "Only VTT, SRT, or TXT subtitle files up to 2MB are allowed."));
    }
    cb(null, true);
  },
});

export const uploadResumePdf = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype !== "application/pdf" || ext !== ".pdf") {
      return cb(new ApiError(400, "Only PDF files up to 10MB are allowed for resumes."));
    }
    cb(null, true);
  },
});

export function resolveSafeUploadPath(filename: string): string | null {
  const baseName = path.basename(filename);
  const resolved = path.resolve(UPLOAD_DIR, baseName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    return null;
  }
  return resolved;
}
