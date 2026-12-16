import cors from "cors";
import express from "express";
import fs from "node:fs";
import helmet from "helmet";
import path from "node:path";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { apiRateLimiter } from "./middlewares/rateLimit.middleware.js";
import { UPLOAD_DIR } from "./middlewares/upload.middleware.js";
import { listBlogPosts } from "./modules/blog/blog.service.js";
import { apiV1Router } from "./routes/index.js";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

function parseOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
}

const configuredOrigins = [
  env.CLIENT_URL,
  env.APP_URL,
  ...env.CORS_ORIGINS.split(",").map((s) => s.trim()),
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "",
  ...(env.isProduction
    ? []
    : ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://localhost:4173"]),
]
  .map(parseOrigin)
  .filter((v): v is string => Boolean(v));

const allowedOrigins = new Set<string>(configuredOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

try {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
} catch {
  // Serverless environments without persistent disk will route media through Cloudinary
}

app.use(
  "/uploads",
  (req, res, next) => {
    const lower = req.path.toLowerCase();
    if (lower.endsWith(".html") || lower.endsWith(".htm") || lower.endsWith(".svg") || lower.endsWith(".js")) {
      return res.status(403).json({ success: false, statusCode: 403, message: "Forbidden asset type" });
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  },
  express.static(UPLOAD_DIR, {
    dotfiles: "deny",
    index: false,
    maxAge: "1d",
  })
);

function resolveCanonicalOrigin(req: express.Request): string {
  const configured = parseOrigin(env.APP_URL || env.CLIENT_URL);
  const hostHeader = req.get("host");
  if (hostHeader) {
    const proto = req.protocol || "https";
    return `${proto}://${hostHeader}`.replace(/\/+$/, "");
  }
  return (
    configured ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://mdjahid-hossaion.vercel.app")
  );
}

function escapeXml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

app.get("/robots.txt", (req, res) => {
  const baseUrl = resolveCanonicalOrigin(req);
  res.type("text/plain").send(
    `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get("/sitemap.xml", async (req, res) => {
  const baseUrl = resolveCanonicalOrigin(req);
  const staticRoutes = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    { path: "/projects", changefreq: "weekly", priority: "0.9" },
    { path: "/skills", changefreq: "monthly", priority: "0.8" },
    { path: "/experience", changefreq: "monthly", priority: "0.8" },
    { path: "/education", changefreq: "monthly", priority: "0.7" },
    { path: "/blog", changefreq: "weekly", priority: "0.8" },
    { path: "/contact", changefreq: "monthly", priority: "0.8" },
  ];

  let blogUrls: Array<{ path: string; lastmod?: string }> = [];
  try {
    const blogRes = await listBlogPosts({ limit: "100", includeDrafts: false });
    blogUrls = (blogRes.items || [])
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        path: `/blog/${encodeURIComponent(String(p.slug))}`,
        lastmod: p.updatedAt ? String(p.updatedAt).slice(0, 10) : undefined,
      }));
  } catch {
    blogUrls = [];
  }

  const urlsXml = [
    ...staticRoutes.map(
      (r) =>
        `  <url>\n    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
    ),
    ...blogUrls.map(
      (b) =>
        `  <url>\n    <loc>${escapeXml(`${baseUrl}${b.path}`)}</loc>${
          b.lastmod ? `\n    <lastmod>${escapeXml(b.lastmod)}</lastmod>` : ""
        }\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    ),
  ].join("\n");

  res
    .type("application/xml")
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`);
});

app.use("/api/v1", apiRateLimiter, apiV1Router);

// Serve built frontend in standalone production deployment if present
const clientDistDir = path.resolve(process.cwd(), "dist");
if (env.isProduction && fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(clientDistDir, "index.html"));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
