# MD Jahid Hossain — Full-Stack 3D Developer Portfolio & Admin CMS

A production-ready **Full-Stack 3D Animated Developer Portfolio** for **MD Jahid Hossain**, built on the preserved **React 18 + Vite 6 + Tailwind CSS 3 + Framer Motion** frontend and powered by a modular **Express + TypeScript + MongoDB Atlas (Mongoose)** backend with a complete **Admin Dashboard** and interactive **Three.js 3D Hero**.

---

## 1. Project Overview

- **Public Portfolio**: Interactive 3D Hero (`Three.js` procedural geometric sculpture with `RoomEnvironment` PBR reflections, pointer parallax, and reduced-motion / `developer.js` code-card toggle), About/Orbit showcase, Services, Skills & Tech Cloud, Experience, Education, filterable Projects with Lightbox gallery modal, Testimonials, Technical Blog (`/blog`, `/blog/:slug`), Contact form (`EmailJS` + MongoDB persistence), and Dark/Light theme switching (`next-themes`).
- **Admin Dashboard (`/admin`, `/admin/login`)**: First-run atomic administrator setup (`Claim Admin Workspace`) followed by JWT Bearer authentication, analytics overview, Hero & About editor, full CRUD for Projects, Skills, Experience, Education, Services, Testimonials, Blog Posts, Social Links, Resume PDF upload, Message inbox & reply status tracking, and Global Site/SEO Settings.
- **Persistent MongoDB + Seamless Dev Fallback**: Connects to MongoDB Atlas via Mongoose when `MONGODB_URI` is configured, and falls back gracefully to a local persistent store (`server/.data/portfolio-store.json`) seeded with Jahid's portfolio data for zero-config local previewing.

---

## 2. Frontend Architecture

- **Framework**: React 18.3.1 + Vite 6.0.1 + Tailwind CSS 3.4.17 + React Router DOM 7.1.1 + Framer Motion 11.15.0 + TypeScript for new modules (`tsconfig.json` with `allowJs: true`).
- **Context & Data Layer**:
  - `src/lib/api.ts`: Centralized `fetch` client with in-memory JWT Bearer token management (`setAuthToken`), JSON/FormData upload helpers, and `401` unauthorized callback.
  - `src/context/AuthContext.tsx`: Handles setup status, one-time initial admin claim, login, logout, and authenticated session state.
  - `src/context/PortfolioContext.tsx`: Hydrates public portfolio collections (`/site-settings`, `/projects`, `/skills`, `/experiences`, `/education`, `/services`, `/testimonials`, `/blog`, `/social-links`, `/resume`), updates document SEO tags, and tracks page views.
- **3D & Motion**:
  - `src/components/Hero3DCanvas.tsx`: Pure `three` WebGL scene with procedural octahedron core, orbiting wireframe polyhedra, orbital rings, instanced particles, exponential pointer damping, `ResizeObserver`, `webglcontextlost` cleanup, software-renderer probe, and `prefers-reduced-motion` static fallback.
  - `src/components/GlobalBackground.tsx`: Unified dark (`#070912`) and light (`#f8fafc`) architectural background across all routes.

---

## 3. Backend MVC Architecture

Structured cleanly under `server/src/` using MVC modular separation (`model`, `validation`, `service`, `controller`, `route`):

- `server/src/config/`: Environment validation (`env.ts`), MongoDB connection (`database.ts`), and initial Jahid portfolio seed data (`seedData.ts`).
- `server/src/middlewares/`: JWT verification & RBAC (`auth.middleware.ts`), Zod request validation (`validate.middleware.ts`), rate limiters (`rateLimit.middleware.ts`), error formatting (`error.middleware.ts`), and safe disk upload checks (`upload.middleware.ts`).
- `server/src/utils/`: `ApiError.ts`, `ApiResponse.ts`, `catchAsync.ts`, `sanitize.ts` (NoSQL `$` stripping & URL safety checks), and `createRepository.ts`.
- `server/src/modules/`:
  - `auth` · `admin` · `projects` · `skills` · `experiences` · `education` · `services` · `testimonials` · `messages` · `blog` · `socialLinks` · `siteSettings` · `analytics` · `resume`

---

## 4. Tech Stack

- **Frontend**: React 18, Vite 6, TypeScript, Tailwind CSS 3, Framer Motion, React Router DOM 7, Three.js, Lucide React, Next Themes, EmailJS Browser, PrismJS, React Icon Cloud.
- **Backend**: Node.js, Express 5, TypeScript, Mongoose (MongoDB Atlas), Zod, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, `express-rate-limit`, Multer, `dotenv`.

---

## 5. Folder Structure

```text
.
├── index.html                  # SEO meta, OpenGraph, Twitter cards, JSON-LD Person schema
├── package.json                # Frontend scripts & dependencies + server shortcuts
├── vite.config.js              # Port 3000 dev server + expressDevBridgePlugin (/api/v1, /uploads)
├── public/                     # Resume PDFs, robots.txt, sitemap.xml
├── src/
│   ├── App.jsx                 # Public & lazy-loaded /blog, /admin/login, /admin routes
│   ├── main.jsx                # ThemeProvider, AuthProvider, PortfolioProvider
│   ├── lib/api.ts              # Centralized API client (in-memory JWT token)
│   ├── context/                # AuthContext & PortfolioContext
│   └── components/
│       ├── Hero3DCanvas.tsx    # Three.js interactive 3D hero scene
│       ├── GlobalBackground.tsx
│       ├── Header.jsx / Footer.tsx
│       ├── Hero.jsx / PortfolioPage.jsx / Orbit.jsx
│       ├── Skills.jsx / Experience.jsx / Education.jsx / Projects.jsx / Contact.jsx
│       ├── ServicesSection.tsx / TestimonialsSection.tsx / BlogPage.tsx
│       └── admin/              # Full Admin Dashboard & Login UI
└── server/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app.ts / server.ts / devBridge.ts
        ├── config/             # env.ts, database.ts, seedData.ts
        ├── middlewares/        # auth, validate, rateLimit, error, upload
        ├── utils/              # ApiError, ApiResponse, catchAsync, sanitize, createRepository
        ├── routes/index.ts     # /api/v1 router
        └── modules/            # 14 MVC modules
```

---

## 6. MongoDB Atlas Setup

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your deployment server IP (or `0.0.0.0/0` for cloud hosting with strong credentials).
4. Copy the connection string (`mongodb+srv://...`) into `MONGODB_URI` in `.env` / `server/.env`.
5. On first startup, `ensureSeedData()` automatically seeds missing collections idempotently without overwriting admin customizations.

---

## 7. Environment Configuration

Copy `.env.example` to `.env` (and `server/.env.example` to `server/.env` if running the backend standalone):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/portfolio?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-64-char-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
ADMIN_SETUP_CODE=
VITE_API_BASE_URL=/api/v1
```

> **Security Note**: Never commit `.env` files or store `JWT_SECRET` / `MONGODB_URI` in frontend source code (`VITE_*` variables are public).

---

## 8. Admin Account Setup & Security

1. Navigate to `/admin/login`.
2. On first run (when no admin exists in the database), the UI displays **Claim Admin Workspace**.
3. Optionally set `ADMIN_SETUP_CODE` in server `.env` to require a verification code during initial setup.
4. Once the first admin is created, `/api/v1/auth/setup` is permanently locked and all subsequent logins require email + `bcrypt`-hashed password verification.
5. Auth tokens are kept strictly in JavaScript memory (`Authorization: Bearer <token>`) and are never written to `localStorage`.

---

## 9. Running Frontend Development

```bash
npm install
npm run dev
```

Runs on `http://localhost:3000` with `/api/v1/*` and `/uploads/*` bridged automatically in development.

---

## 10. Running Backend Standalone

```bash
npm run server:dev
```

Runs the Express API server directly on `http://localhost:5000` (`PORT` in `server/.env`).

---

## 11. API Endpoints (`/api/v1`)

| Module | Public Endpoints | Protected Admin Endpoints (`Bearer JWT`) |
| --- | --- | --- |
| **Health** | `GET /health` | — |
| **Auth** | `GET /auth/setup-status`, `POST /auth/setup`, `POST /auth/login` | `GET /auth/me`, `POST /auth/logout` |
| **Admin** | — | `GET /admin/overview`, `GET /admin/profile`, `PATCH /admin/profile`, `PATCH /admin/password` |
| **Projects** | `GET /projects`, `GET /projects/:id` | `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id` |
| **Skills** | `GET /skills` | `POST /skills`, `PATCH /skills/:id`, `DELETE /skills/:id` |
| **Experience** | `GET /experiences` | `POST /experiences`, `PATCH /experiences/:id`, `DELETE /experiences/:id` |
| **Education** | `GET /education` | `POST /education`, `PATCH /education/:id`, `DELETE /education/:id` |
| **Services** | `GET /services` | `POST /services`, `PATCH /services/:id`, `DELETE /services/:id` |
| **Testimonials** | `GET /testimonials` | `GET /testimonials/admin/all`, `POST /testimonials`, `PATCH /testimonials/:id`, `DELETE /testimonials/:id` |
| **Messages** | `POST /messages` | `GET /messages`, `PATCH /messages/:id`, `DELETE /messages/:id` |
| **Blog** | `GET /blog`, `GET /blog/:slug` | `GET /blog/admin/all`, `POST /blog`, `PATCH /blog/:id`, `DELETE /blog/:id` |
| **Social Links** | `GET /social-links` | `POST /social-links`, `PATCH /social-links/:id`, `DELETE /social-links/:id` |
| **Site Settings** | `GET /site-settings` | `PUT /site-settings` |
| **Dynamic Navbar** | `GET /navbar` | `GET /navbar/admin`, `PATCH /navbar/settings`, `POST /navbar/links`, `PATCH /navbar/links/:id`, `DELETE /navbar/links/:id`, `PATCH /navbar/reorder` |
| **Integrations** | `GET /integrations/public` | `GET /integrations/admin`, `PATCH /integrations/admin`, `POST /integrations/test` |
| **Resume & Uploads** | `GET /resume` | `PUT /resume`, `POST /resume/upload-pdf`, `POST /resume/upload-image` |
| **Analytics** | `POST /analytics/track` | `GET /analytics` |

---

## 12. Production Build

```bash
npm run typecheck
npm run server:typecheck
npm run lint
npm run build
npm run server:build
npm start
```

`server/src/app.ts` serves the built `dist/` frontend bundle in production when `NODE_ENV=production` and exposes the full API under `/api/v1`.

---

## 13. Deployment Guide

- **Full-Stack Node Host (Render / Railway / Fly.io / VPS)**:
  1. Set environment variables (`NODE_ENV=production`, `PORT=3000`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`).
  2. Build command: `npm install && npm run build && npm run server:build`.
  3. Start command: `npm start`.
- **Split Hosting (Vercel Frontend + Render/Railway Backend)**:
  - Set `VITE_API_BASE_URL=https://your-api-domain.com/api/v1` on the frontend and `CLIENT_URL=https://your-frontend-domain.com` on the backend.

---

## 14. Troubleshooting

- **MongoDB connection warning on startup**: Ensure `MONGODB_URI` is valid and your Atlas IP allowlist permits connections. Without `MONGODB_URI`, the server uses the local file store (`server/.data/portfolio-store.json`) so the app remains functional.
- **Port 3000 already in use**: Stop any stale Vite/Node process or change `PORT` in `.env` when running standalone backend.
- **3D Hero shows static emblem**: Hardware WebGL may be disabled or `prefers-reduced-motion` is enabled in OS accessibility settings; visitors can also toggle `developer.js` code view at any time.
