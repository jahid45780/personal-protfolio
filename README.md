# New_prodfolio-web — MD Jahid Hossain Portfolio & CMS Platform

Full-stack developer portfolio, multimedia publishing CMS, and personal AI assistant platform for **MD Jahid Hossain**, built with React 18, Vite 6, Tailwind CSS 3, Three.js, Framer Motion, Express, TypeScript, and MongoDB Atlas (with automatic local JSON store fallback for offline development).

---

## 1. Project Overview

**New_prodfolio-web** combines a public 3D interactive developer portfolio with a protected administrative CMS and an integrated AI portfolio assistant:

- **Public Portfolio**: Hero with interactive Three.js WebGL scene (`Hero3DCanvas`), About & DARKVENCE company affiliation showcase, Orbit section, Services, Technical & Business Skills + interactive Tag Cloud, Experience timeline, Education credentials, filterable Projects & Lightbox modal, Testimonials, Multimedia Blog (`/blog`, `/blog/:slug`), Contact form (`EmailJS` + backend persistence), Dark/Light theme switching, Mobile Bottom Navigation, and an optional 3D first-visit Cinematic Loader.
- **Multimedia Publishing CMS**: Full CRUD for **Written Articles**, **Video Posts** (MP4/WebM/MOV/OGV uploads or external links, custom video player, VTT/SRT subtitles, duration, thumbnails), and **Photo Posts** (multi-image galleries + captions).
- **Admin Dashboard (`/admin`, `/admin/login`)**: Protected control center managing Hero/About copy, Projects, Skills, Experience, Education, Services, Testimonials moderation, Blog posts & categories, Social Links, Resume PDF, Contact Messages inbox, Dynamic Navbar & Mobile Navigation links, Loading Screen & Appearance settings, Responsive Breakpoints, Integrations/Analytics, Site Settings snapshots, and Jahid AI Assistant knowledge base & conversations.
- **Jahid AI Assistant**: Floating personal digital representative grounded strictly in MD Jahid Hossain's personal CMS profile, skills, education, services, projects, and knowledge base (with unrelated external company data isolated out of AI retrieval).

---

## 2. Features

- **Interactive 3D Experience**: Procedural `Three.js` hero sculpture (`Hero3DCanvas`), unified 3D backdrop (`UnifiedThreeBackdrop`), cinematic first-visit loader (`CinematicLoader`), and interactive 3D floating glassmorphism navbar + JAHID brand badge.
- **Role-Based Admin Authentication**: Initial admin bootstrap via CLI (`npm run admin:create`) or first-run workspace claim, `bcryptjs` password hashing (cost 12), JWT Bearer authentication kept in memory, server-side JWT revocation via `tokenVersion`, and rate-limited auth endpoints.
- **Multimedia Blog CMS**: Articles (Markdown + PrismJS code highlighting), Video Posts (`VideoPlayer`), Photo Gallery Posts, categories, tags, drafts, SEO metadata per post, and view counters.
- **Server-Side Personal AI Agent**: Multi-provider adapter supporting **Gemini** (`@google/genai` or REST), **Groq**, and **OpenRouter** with grounded retrieval, prompt-injection detection, output credential redaction, and per-IP/session rate limiting.
- **Dynamic SEO & Accessibility**: Per-route `<title>`, `<meta name="description">`, OpenGraph/Twitter tags, canonical URLs, `noindex` on `/admin*`, dynamic `/robots.txt` + `/sitemap.xml`, and `MotionConfig reducedMotion="user"`.
- **Database Flexibility**: Connects to MongoDB Atlas via Mongoose when `MONGODB_URI` is provided; otherwise runs seamlessly against `server/.data/portfolio-store.json`.

---

## 3. Tech Stack

### Frontend
| Package | Version in `package.json` | Purpose |
| --- | --- | --- |
| React / React DOM | `^18.3.1` | UI component runtime |
| Vite | `^6.0.1` (resolved `6.4.6`) | Dev server (port `3000`) & bundler |
| TypeScript | `^7.0.2` (root) / `^5.7.3` (server) | Static type checking |
| React Router DOM | `^7.1.1` | Client-side routing |
| Tailwind CSS | `^3.4.17` | Utility-first styling |
| Framer Motion | `^11.15.0` | Animations & reduced-motion support |
| Three.js (`three`) | `^0.187.0` | Procedural 3D hero, backdrop & loader |
| Lucide React | `^0.469.0` | UI icon system |
| `next-themes` | `^0.4.4` | Dark / light theme management |
| `react-markdown` | `^10.1.0` | Safe Markdown blog rendering |
| `prismjs` | `^1.29.0` | Code snippet syntax highlighting |
| `@emailjs/browser` | `^4.4.1` | Client-side EmailJS contact dispatch |
| `zod` | `^4.6.7` | Validation schemas |

### Backend
| Package | Version | Purpose |
| --- | --- | --- |
| Express | `^4.21.2` (`server`) / `^5.3.0` (root) | HTTP API & production SPA server |
| Mongoose | `^8.9.5` (`server`) / `^9.13.4` (root) | MongoDB Atlas ODM |
| `jsonwebtoken` | `^9.0.2` / `^9.0.3` | Signed Bearer JWT authentication |
| `bcryptjs` | `^2.4.3` / `^3.0.3` | Password hashing |
| `multer` | `^1.4.5-lts.1` / `^2.5.0` | Disk upload handling (images, video, PDF, subtitles) |
| `helmet` | `^8.0.0` / `^9.0.0` | Security headers |
| `cors` | `^2.8.5` / `^2.8.6` | Strict origin allowlist CORS |
| `express-rate-limit` | `^7.5.0` / `^8.7.6` | Brute-force & AI endpoint throttling |
| `zod` | `^3.24.1` / `^4.6.7` | Request validation |
| `tsx` | `^4.19.2` / `^4.23.16` | TypeScript runtime & Node test runner |

---

## 4. Project Structure

```text
.
├── .env.example                 # Safe template of all supported env variables
├── .gitignore                   # Excludes .env, dist, server/.data, server/uploads
├── vercel.json                  # Vercel build, API rewrites (/api/index), headers, SPA fallback
├── index.html                   # Base HTML, fonts, canonical, JSON-LD Person schema
├── package.json                 # Root scripts (dev, build, lint, test, admin:create, start)
├── vite.config.js               # Port 3000 Vite server + expressDevBridgePlugin + chunking
├── api/
│   └── index.ts                 # Vercel Serverless entrypoint wrapping Express + MongoDB Atlas
├── public/                      # Static resume PDFs, robots.txt, sitemap.xml
├── docs/
│   ├── SECURITY_AUDIT.md        # Detailed security audit findings & verification
│   └── PROJECT_AUDIT.md         # Full architecture, bug fixes, tests & optimization report
├── src/
│   ├── App.jsx                  # Route tree, dynamic route SEO, MotionConfig reducedMotion
│   ├── main.jsx                 # App root providers (Theme, Auth, Portfolio)
│   ├── lib/                     # api.ts (fetch + in-memory JWT), tracking.ts, utils.js
│   ├── context/                 # AuthContext.tsx, PortfolioContext.tsx
│   └── components/              # Public sections, Three.js scenes, BlogPlayer, AdminDashboard
└── server/
    ├── package.json             # Standalone backend scripts & dependencies
    ├── tsconfig.json            # Server TypeScript compiler config
    └── src/
        ├── app.ts               # Express app, Helmet, strict CORS, /uploads, SEO routes, /api/v1
        ├── server.ts            # Production HTTP bootstrap & Slowloris request timeouts
        ├── devBridge.ts         # Vite dev middleware bridge to Express app
        ├── scripts/
        │   └── createAdmin.ts   # CLI initial admin bootstrap (npm run admin:create)
        ├── tests/
        │   └── audit.test.ts    # Automated security, auth, API & AI isolation test suite
        ├── config/              # env.ts, database.ts, seedData.ts
        ├── middlewares/         # auth, rateLimit, validate, error, upload (magic-byte check)
        ├── utils/               # ApiError, ApiResponse, catchAsync, sanitize, createRepository
        ├── routes/index.ts      # /api/v1 API router
        └── modules/             # 20 modular MVC domains (auth, admin, aiAgent, blog, projects, etc.)
```

---

## 5. System Requirements

- **Node.js**: `v20.x` or `v22.x` LTS (tested on Node `v22+`)
- **Package Manager**: `npm` (`10+`) or `bun` (`1.4+`)
- **Database**: MongoDB Atlas cluster (recommended for production) or local disk persistence (`server/.data/portfolio-store.json`, automatic fallback when `MONGODB_URI` is empty)

---

## 6. Installation

```bash
# Install root workspace dependencies
npm install

# Install standalone server dependencies (if deploying/running server separately)
npm --prefix server install
```

---

## 7. Environment Configuration

Copy `.env.example` to `.env` at the project root (and optionally `server/.env` when running standalone backend scripts):

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Frontend API base path (use `/api/v1` for same-origin/dev bridge) |
| `NODE_ENV` | Yes | `development`, `production`, or `test` |
| `PORT` | Yes | Backend HTTP port (`5000` dev standalone, `3000` full-stack `npm start`) |
| `CLIENT_URL` | Yes | Primary allowed frontend origin (e.g. `https://mdjahid-hossaion.vercel.app`) |
| `APP_URL` | Recommended | Public app origin used for CORS allowlist & canonical SEO URLs |
| `CORS_ORIGINS` | Optional | Comma-separated extra allowed CORS origins |
| `MONGODB_URI` | Prod Yes | MongoDB Atlas SRV connection string (empty triggers local JSON store) |
| `JWT_SECRET` | Prod Yes | Minimum 32-character random secret for JWT signing |
| `JWT_EXPIRES_IN` | Optional | Token lifetime (default `7d`) |
| `ADMIN_SETUP_CODE` | Optional | Extra verification code required on `/admin/login` first-run setup |
| `AI_PROVIDER` | Optional | `gemini`, `groq`, or `openrouter` (default `gemini`) |
| `AI_MODEL` | Optional | Preferred Gemini model ID (default `gemini-3.8-flash`); Groq and OpenRouter use their own configured fallback models |
| `AI_REQUEST_TIMEOUT_MS` | Optional | Upstream LLM timeout in ms (default `15000`, range `3000–45000`) |
| `GEMINI_API_KEY` | AI Optional | Server-side Google Gemini API key |
| `GROQ_API_KEY` | AI Optional | Server-side Groq API key |
| `OPENROUTER_API_KEY` | AI Optional | Server-side OpenRouter API key |
| `CLOUDINARY_*` | Optional | Optional Cloudinary credentials if storing media remotely |

> **Security Rule**: Never place `JWT_SECRET`, `MONGODB_URI`, or AI API keys in any `VITE_*` variable.

---

## 8. Running Locally

### Single-Command Dev Mode (Frontend + Bridged API on Port 3000)

```bash
npm run dev
```

Open `http://localhost:3000`. Vite serves the React frontend and bridges `/api/v1/*`, `/uploads/*`, and `/sitemap.xml` directly into `server/src/devBridge.ts`.

### Split Backend + Frontend Development

```bash
# Terminal 1: Standalone Express API (http://localhost:5000)
npm run server:dev

# Terminal 2: Vite Frontend (http://localhost:3000)
npm run dev
```

---

## 9. Database Setup

### Option A — Zero-Config Local Persistent Store (Development / Preview)
Leave `MONGODB_URI` blank in `.env`. On startup, `connectDatabase()` logs that it is using `server/.data/portfolio-store.json` and seeds missing default portfolio sections automatically via `ensureSeedData()` without overwriting existing entries.

### Option B — MongoDB Atlas (Production)
1. Create a MongoDB Atlas cluster and database user (`readWrite`).
2. Restrict **Network Access** to your backend host IP (or required egress range).
3. Set `MONGODB_URI` in `.env`.
4. Ensure `JWT_SECRET` is a strong random 32+ character string before booting in production.

---

## 10. Create the First Admin Account

Never rely on hardcoded demo credentials. Choose one of the two supported bootstrap flows:

### Recommended: CLI Admin Bootstrap (`npm run admin:create`)
Run the interactive terminal script (masks password input, validates password complexity, hashes with `bcryptjs` cost 12):

```bash
npm run admin:create
```

Non-interactive / CI usage (flags + env password):

```bash
ADMIN_BOOTSTRAP_PASSWORD="YourStrongPassword123!" npm run admin:create -- --name "MD Jahid Hossain" --email "admin@example.com"
```

- Passwords must be **8–128 characters** and include uppercase, lowercase, and at least one number.
- Once an administrator account exists, running `admin:create` again aborts unless `--allow-additional` is explicitly provided.

### Browser First-Run Workspace Claim (Fresh Install)
When zero admin accounts exist in the active store:
1. Open `/admin/login`.
2. Fill in **Claim Admin Workspace** (and `ADMIN_SETUP_CODE` if set in `.env`).
3. Once created, `POST /api/v1/auth/setup` permanently locks and returns `403` to any future request.

---

## 11. Admin Dashboard Guide

Navigate to `/admin/login` and sign in to access `/admin`:

- **Overview & Activity**: View total projects, published posts, unread messages, and recent admin audit logs.
- **Content Management**: Edit Hero & About sections, DARKVENCE company card, Skills, Experiences, Education, Services, Featured Projects (case-study fields + gallery), Social Links, Resume PDF, and Testimonials approval status (`approved` / `pending` / `hidden`).
- **Multimedia Blog CMS**: Create/edit/delete **Articles**, **Video Posts** (MP4/WebM/MOV/OGV uploads + VTT/SRT subtitles + poster thumbnails), or **Photo Posts**, plus manage blog categories.
- **UI & Navigation Controls**: Customize the floating 3D Navbar & JAHID logo, Mobile Bottom Nav items, 3D Cinematic Loading Screen, Theme Appearance defaults, and Responsive Breakpoints.
- **Inbox & Security**: Read/filter/update contact inquiries, manage tracking integrations (GA4 / Meta Pixel / GTM), export/restore site settings snapshots, and change your admin password (which revokes all prior active JWT sessions immediately).

---

## 12. AI Agent Configuration

**Jahid AI Assistant** is managed in the Admin Dashboard under the **AI Agent** tab and powered by `server/src/modules/aiAgent/`:

- Configure **Gemini** (`AI_PROVIDER=gemini`), **Groq** (`AI_PROVIDER=groq`), or **OpenRouter** (`AI_PROVIDER=openrouter`) with the matching server-side key (`GEMINI_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY`).
- Customize the agent's name, role, avatar, welcome message, suggested questions, response length cap, per-minute rate limit, and system instructions.
- **Knowledge Isolation Guarantee**: `aiKnowledge.service.ts` retrieves from the admin AI knowledge base and Jahid's personal CMS sections (`siteSettings` personal fields, `skills`, `experiences`, `education`, `services`, `socialLinks`, `projects`) while automatically filtering out any DARKVENCE / external-company references (`containsBlockedCompanyData`).
- If no external AI API key is configured, the backend safely serves grounded portfolio fallback responses without crashing.

---

## 13. API Documentation (`/api/v1`)

| Domain | Public Routes | Admin Routes (`Authorization: Bearer <jwt>`) |
| --- | --- | --- |
| **Health & SEO** | `GET /api/v1/health`, `GET /robots.txt`, `GET /sitemap.xml` | — |
| **Auth** | `GET /auth/setup-status`, `POST /auth/setup`, `POST /auth/login` | `GET /auth/me`, `POST /auth/logout`, `PATCH /auth/change-password` |
| **Admin & Uploads** | — | `GET /admin/overview`, `GET /admin/activities`, `POST /admin/upload`, `POST /admin/upload-batch`, `POST /admin/upload-video`, `POST /admin/upload-subtitle`, `DELETE /admin/upload/:filename` |
| **Projects** | `GET /projects`, `GET /projects/:id` (published only unless admin) | `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id` |
| **Blog & Categories** | `GET /blog`, `GET /blog/:slug` (published only unless admin), `GET /blog-categories` | `POST /blog`, `PATCH /blog/:id`, `DELETE /blog/:id`, `POST/PATCH/DELETE /blog-categories` |
| **Testimonials** | `GET /testimonials` (approved only — `?all=true` ignored unless admin) | `GET /testimonials/admin/all`, `POST /testimonials`, `PATCH /testimonials/:id`, `PATCH /testimonials/:id/status`, `DELETE /testimonials/:id` |
| **Portfolio Entities** | `GET /skills`, `GET /experiences`, `GET /education`, `GET /services`, `GET /social-links` | `POST`, `PATCH /:id`, `DELETE /:id` on each module |
| **Site Settings & UI** | `GET /site-settings`, `GET /navbar`, `GET /navigation`, `GET /loading-screen`, `GET /appearance`, `GET /responsive-settings` | `PUT` / `PATCH` + rollback endpoints (`site-settings`) |
| **Messages & Analytics** | `POST /messages`, `POST /analytics/track` | `GET/PATCH/DELETE /messages`, `GET /analytics` |
| **Resume** | `GET /resume` | `PATCH /resume`, `POST /resume/upload` |
| **AI Agent** | `GET /ai-agent/config`, `POST /ai-agent/chat` | `GET/PUT /admin/ai-agent/settings`, CRUD `/admin/ai-agent/knowledge`, `GET /admin/ai-agent/analytics`, `GET/DELETE /admin/ai-agent/conversations` |

---

## 14. Security Guidelines

- **JWT & Session Revocation**: Every admin account tracks a `tokenVersion` integer. Logging out (`POST /auth/logout`) or changing passwords (`PATCH /auth/change-password`) increments `tokenVersion`, immediately invalidating previously issued Bearer tokens. Tokens are held in memory in the browser (never in `localStorage`).
- **CORS Allowlist**: Cross-origin requests are restricted to explicit `CLIENT_URL`, `APP_URL`, and `CORS_ORIGINS` origins (plus local dev ports when `NODE_ENV !== "production"`).
- **Upload Verification**: Uploads enforce MIME type, extension allowlists, size limits, and **magic-byte signature inspection** (`JPEG`, `PNG`, `GIF`, `WebP`, `%PDF-`, `MP4/MOV ftyp`, `WebM`, `OGV`, and UTF-8 non-script subtitles). `/uploads` refuses `.html`, `.htm`, `.svg`, and `.js` with `X-Content-Type-Options: nosniff`.
- **Input Sanitization**: Request payloads recursively strip `$*` NoSQL operators, dotted keys, and prototype-pollution keys (`__proto__`, `constructor`, `prototype`), and validate URLs with `isSafeHttpOrRelativeUrl`.

---

## 15. Deployment Guide (GitHub + Vercel & Node Hosts)

### Option 1 — Full-Stack Deployment on Vercel via GitHub (Recommended)

`vercel.json` + `api/index.ts` deploy both the **Vite React SPA (`dist/`)** and the **Express API (`/api/v1/*`)** in one Vercel project:

1. **Prepare MongoDB Atlas & Cloudinary**:
   - In MongoDB Atlas, create a cluster, create a database user (`readWrite`), and allow Vercel serverless egress (`0.0.0.0/0` in Network Access, protected by strong DB credentials).
   - Create a Cloudinary account and note your `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` (required for persistent image, subtitle, and PDF uploads on Vercel's read-only serverless filesystem).
2. **Push Code to GitHub**:
   ```bash
   git status          # Confirm .env, server/.data/, and server/uploads/ are NOT staged
   git add .
   git commit -m "Prepare production build for Vercel"
   git push origin main
   ```
3. **Import Repository in Vercel**:
   - Go to **Vercel Dashboard → Add New → Project** and select your GitHub repository.
   - Framework Preset: **Vite** (`vercel.json` sets `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and routes `/api/*`, `/sitemap.xml`, and `/robots.txt` to `api/index.ts`).
4. **Configure Required Vercel Environment Variables** (*Settings → Environment Variables*):
   - `NODE_ENV=production`
   - `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/portfolio?retryWrites=true&w=majority`
   - `JWT_SECRET=<random-64-char-hex-string>`
   - `CLIENT_URL=https://<your-domain>.vercel.app`
   - `APP_URL=https://<your-domain>.vercel.app`
   - `VITE_API_BASE_URL=/api/v1`
   - `ADMIN_SETUP_CODE=<secret-code-to-protect-first-login-claim>` *(recommended before first public deploy)*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(required for admin file uploads on Vercel)*
   - `AI_PROVIDER=gemini` *(or `groq` / `openrouter`)* + matching `GEMINI_API_KEY` / `GROQ_API_KEY` / `OPENROUTER_API_KEY`
5. **Deploy & Verify**:
   - Trigger **Deploy** on Vercel.
   - Visit `https://<your-domain>.vercel.app/api/v1/health` and confirm `"database": "mongodb-atlas"` and `"cloudinaryConfigured": true`.
   - Bootstrap your admin account either locally against `MONGODB_URI` via `npm run admin:create` before opening `/admin/login`, or immediately claim it at `/admin/login` using your `ADMIN_SETUP_CODE`.

> **Vercel Payload Limit Note**: Vercel Serverless Functions enforce a **4.5 MB** request body limit. Images (`<= 4.5 MB`), captions, and resumes upload cleanly through `/api/v1/admin/upload` → Cloudinary. For large MP4 videos (> 4.5 MB), paste an external/Cloudinary video URL directly in the Blog CMS or deploy the Express backend on a stateful Node host.

### Option 2 — Full-Stack Single Node Host (Render / Railway / Fly.io / VPS)

1. Configure environment variables (`NODE_ENV=production`, `PORT=3000`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `APP_URL`).
2. Build frontend and backend TypeScript output:
   ```bash
   npm run build && npm run server:build
   ```
3. Bootstrap your initial admin account before exposing `/admin`:
   ```bash
   npm run admin:create
   ```
4. Start the unified production server (serves `dist/` SPA and `/api/v1` API):
   ```bash
   npm start
   ```

### Option 3 — Split Hosting (Vercel Frontend + External Node Backend)
- Point `VITE_API_BASE_URL=https://your-api-domain.com/api/v1` in Vercel's build env vars and add the Vercel frontend origin to `CLIENT_URL` / `CORS_ORIGINS` on the backend.

---

## 16. Troubleshooting

- **`401 Unauthorized` after server restart in local dev**: If `JWT_SECRET` is omitted from `.env`, an ephemeral secret is generated per server boot (`env.ts`). Set a persistent 32+ character `JWT_SECRET` in `.env` to preserve tokens across restarts.
- **Local store warning on startup**: Without `MONGODB_URI`, the server safely uses `server/.data/portfolio-store.json`. Ensure write permissions exist on `server/.data` and `server/uploads`.
- **Upload returns `400 File content does not match...`**: The uploaded file's binary header does not match its extension (e.g., renamed text/HTML file). Re-export as a valid JPG, PNG, WebP, GIF, PDF, MP4, WebM, MOV, or OGV file.
- **WebGL / 3D Canvas shows static fallback**: Hardware acceleration may be disabled or `prefers-reduced-motion: reduce` is enabled in OS settings; this is intentional for accessibility and performance.

---

## 17. Developer Workflow & Verification Commands

```bash
# Type-check frontend and backend
npm run typecheck
npm run server:typecheck

# Run ESLint across project
npm run lint

# Run automated backend API, auth, upload, and AI isolation tests (isolated temp workspace)
npm test

# Build production frontend & backend bundles
npm run build
npm run server:build
```

---

## 18. License & Credits

- **Author & Portfolio Owner**: MD Jahid Hossain (Dhaka, Bangladesh)
- **GitHub**: https://github.com/jahid45780
- **LinkedIn**: https://www.linkedin.com/in/md-jahid-91589a295
- **Portfolio**: https://mdjahid-hossaion.vercel.app
- **License**: No OSI `LICENSE` file is bundled in this repository; all portfolio content, branding, and custom source code remain copyright © MD Jahid Hossain unless a license file is added.
