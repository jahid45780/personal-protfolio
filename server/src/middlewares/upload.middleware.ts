import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

export const UPLOAD_DIR = isServerlessRuntime
  ? path.join(os.tmpdir(), "portfolio-uploads")
  : path.resolve(process.cwd(), "server/uploads");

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

export const uploadResume = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed: Record<string, string[]> = {
      ".pdf": ["application/pdf"],
      ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"],
    };
    if (!allowed[ext] || !allowed[ext].includes(file.mimetype)) {
      return cb(new ApiError(400, "Upload a PDF, DOCX, or DOC document up to 10MB."));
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

export function safeUnlink(filePath?: string): void {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Best-effort temp file cleanup
  }
}

function readHeaderBytes(filePath: string, length = 32): Buffer {
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buf, 0, length, 0);
    return buf.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

export function validateUploadedFileSignature(
  file: Express.Multer.File,
  kind: "image" | "video" | "subtitle" | "pdf" | "docx"
): void {
  if (!file?.path || !fs.existsSync(file.path)) {
    throw new ApiError(400, "Uploaded file could not be verified on disk.");
  }

  const header = readHeaderBytes(file.path, 64);

  if (kind === "image") {
    const isJpeg = header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    const isPng =
      header.length >= 8 &&
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47 &&
      header[4] === 0x0d &&
      header[5] === 0x0a &&
      header[6] === 0x1a &&
      header[7] === 0x0a;
    const isGif =
      header.length >= 6 &&
      (header.subarray(0, 6).toString("ascii") === "GIF87a" ||
        header.subarray(0, 6).toString("ascii") === "GIF89a");
    const isWebp =
      header.length >= 12 &&
      header.subarray(0, 4).toString("ascii") === "RIFF" &&
      header.subarray(8, 12).toString("ascii") === "WEBP";

    if (!isJpeg && !isPng && !isGif && !isWebp) {
      safeUnlink(file.path);
      throw new ApiError(400, "File content does not match a valid JPG, PNG, GIF, or WebP image.");
    }
    return;
  }

  if (kind === "pdf") {
    const isPdf = header.length >= 5 && header.subarray(0, 5).toString("ascii") === "%PDF-";
    if (!isPdf) {
      safeUnlink(file.path);
      throw new ApiError(400, "Uploaded file is not a valid PDF document.");
    }
    return;
  }

  if (kind === "docx") {
    const bytes = fs.readFileSync(file.path);
    const hasZipLocalHeader = bytes.length > 30 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    const hasWordDocument = bytes.includes(Buffer.from("word/document.xml", "ascii"));
    if (!hasZipLocalHeader || !hasWordDocument) {
      safeUnlink(file.path);
      throw new ApiError(400, "Uploaded file is not a valid DOCX document.");
    }
    return;
  }

  if (kind === "video") {
    const hasFtyp = header.length >= 12 && header.subarray(4, 8).toString("ascii") === "ftyp";
    const isWebm =
      header.length >= 4 &&
      header[0] === 0x1a &&
      header[1] === 0x45 &&
      header[2] === 0xdf &&
      header[3] === 0xa3;
    const isOgg = header.length >= 4 && header.subarray(0, 4).toString("ascii") === "OggS";

    if (!hasFtyp && !isWebm && !isOgg) {
      safeUnlink(file.path);
      throw new ApiError(400, "File content does not match a valid MP4, MOV, WebM, or OGV video.");
    }
    return;
  }

  if (kind === "subtitle") {
    if (header.includes(0x00)) {
      safeUnlink(file.path);
      throw new ApiError(400, "Subtitle file contains invalid binary bytes.");
    }
    const sample = fs.readFileSync(file.path, "utf8").slice(0, 2000).toLowerCase();
    if (sample.includes("<script") || sample.includes("javascript:")) {
      safeUnlink(file.path);
      throw new ApiError(400, "Subtitle file contains disallowed markup.");
    }
  }
}
