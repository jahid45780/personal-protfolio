# Project Audit Report — New_prodfolio-web

**Audit Date**: 2026-12-16  
**Project**: `New_prodfolio-web`  
**Scope**: Architecture inspection, bug discovery & fixes, performance/SEO/accessibility optimization, automated testing, and documentation hygiene.

---

## 1. Architecture Summary

- **Frontend (`src/`)**: React `18.3.1` + Vite `6.4.6` + TypeScript/JS + Tailwind CSS `3.4.17` + Framer Motion `11.15.0` + Three.js `0.187.0`. Uses centralized `PortfolioContext`, `AuthContext` (memory-only JWT token), lazy-loaded routes (`/blog`, `/blog/:slug`, `/admin/login`, `/admin`), and interactive 3D canvases (`Hero3DCanvas`, `UnifiedThreeBackdrop`, `CinematicLoader`).
- **Backend (`server/src/`)**: Modular Express API (`20` feature modules under `server/src/modules/`) with Zod request validation, Helmet + strict CORS, Multer disk/Cloudinary media handling, Mongoose models for MongoDB Atlas, and transparent local persistent store fallback (`server/.data/portfolio-store.json`) when `MONGODB_URI` is blank.
- **Dev & Production Delivery**: Vite dev server runs on port `3000` with `expressDevBridgePlugin` bridging `/api/v1/*`, `/uploads/*`, and `/sitemap.xml` to `server/src/devBridge.ts`. Production builds output `dist/` (frontend) and `server/dist/` (backend), served unified via `npm start`.

---

## 2. Functional Bugs Discovered & Fixed

1. **AI Knowledge Retrieval Unwrapping Bug (`server/src/modules/aiAgent/aiKnowledge.service.ts`)**:
   - **Root Cause**: `listExperiences(false)`, `listEducation(false)`, `listServices(false)`, and `listSocialLinks(false)` return `{ items: [...] }`, whereas `retrieveGroundedContext()` treated their return values as bare arrays. As a result, live CMS Education, Services, Social Links, and Personal Experiences were silently skipped in Jahid AI responses.
   - **Fix**: Updated `retrieveGroundedContext()` to unwrap `Array.isArray(res?.items) ? res.items : []` cleanly while keeping `containsBlockedCompanyData` filtering active so DARKVENCE stays strictly excluded.
2. **Draft Blog Preview & Project Visibility Gaps (`server/src/modules/blog/blog.route.ts`, `project.route.ts`)**:
   - **Root Cause**: Public `GET /blog`, `GET /blog/:slug`, `GET /projects`, and `GET /projects/:id` routes lacked `optionalProtect`, preventing authenticated admin JWTs from previewing draft entries consistently while leaving `GET /projects/:id` exposed to public draft ID lookups.
   - **Fix**: Added `optionalProtect` middleware to `GET` endpoints and enforced `published !== false` checks when `includeUnpublished` is false.
3. **Broken Static SEO Artifacts (`public/robots.txt`, `public/sitemap.xml`, `server/src/app.ts`)**:
   - **Root Cause**: `public/sitemap.xml` used invalid relative `<loc>/</loc>` paths without scheme/domain and `robots.txt` omitted `/admin` disallow + `Sitemap:` directive; live published blog slugs were absent from sitemap output.
   - **Fix**: Added dynamic Express `/robots.txt` and `/sitemap.xml` endpoints emitting canonical origin URLs plus published blog posts, bridged `/sitemap.xml` in `vite.config.js`, and fixed static `public/robots.txt` / `public/sitemap.xml` + `index.html` canonical/robots meta tags.
4. **Unused ESLint Directive (`src/components/Contact.jsx`) & Image Referrer Attribute (`src/components/FloatingAiAgent.tsx`)**:
   - Cleaned unused `eslint-disable react/no-unescaped-entities` comment in `Contact.jsx` and added `referrerPolicy="no-referrer"` on custom AI avatar images in `FloatingAiAgent.tsx`.

---

## 3. Performance, SEO, and Accessibility Improvements

- **Vite Bundle Splitting (`vite.config.js`)**: Configured `build.rollupOptions.output.manualChunks` (`three-vendor`, `motion-vendor`, `react-vendor`, `markdown-vendor`), reducing the primary entry JS chunk from **1,726.11 kB** (`457.20 kB` gzip) to **416.48 kB** (`97.18 kB` gzip) and isolating heavy Three.js and Markdown parsers into cacheable chunks.
- **Dynamic Route SEO (`src/App.jsx`)**: Syncs `document.title`, `meta[name="description"]`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, canonical `<link>`, and `<meta name="robots" content="noindex, nofollow">` on `/admin*` (with article-specific SEO tags on `/blog/:slug`).
- **Accessibility & Motion (`src/App.jsx`, `src/components/admin/AdminLoginPage.tsx`)**: Wrapped app routes in `<MotionConfig reducedMotion="user">`, wrapped route outlet in `<main>`, added `htmlFor`/`id` bindings and `autoComplete` attributes on `AdminLoginPage.tsx`, and aligned setup password helper copy with backend `strongPasswordSchema` rules.

---

## 4. Verification & Test Results

Executed after final code and dependency updates:

| Check | Command | Outcome |
| --- | --- | --- |
| Frontend TypeScript | `npm run typecheck` | **Passed** (`0` errors) |
| Backend TypeScript | `npm run server:typecheck` | **Passed** (`0` errors) |
| ESLint | `npm run lint` | **Passed** (`0` errors, `5` pre-existing fast-refresh warnings in `src/components/ui/*`) |
| Automated Audit Suite | `npm test` (`tsx --test server/src/tests/*.test.ts`) | **Passed** (`8/8` subtests in isolated temp store: health/SEO routes, CORS allowlist, sanitization, strong password + JWT `tokenVersion` revocation on logout/password change, RBAC on testimonials/draft projects, magic-byte upload checks, AI DARKVENCE isolation & credential redaction, and `createAdmin` CLI bootstrap) |
| Production Frontend Build | `npm run build` | **Passed** (`dist/assets/index-*.js` reduced to `416.48 kB`) |
| Production Server Build | `npm run server:build` | **Passed** (`server/dist/` compiled cleanly) |
| Dependency Security Audit | `bun audit` | **Passed** (`0` vulnerabilities across `648` packages after removing unused `create-react-router`) |
| Live Runtime Smoke Check | `http://127.0.0.1:3000` endpoints after `restart_dev_server` | `/`, `/robots.txt`, `/sitemap.xml`, `/api/v1/health`, `/api/v1/ai-agent/config`, `/api/v1/projects` returned `200`; unauthenticated `/api/v1/admin/overview` returned `401` |

---

## 5. Remaining Technical Debt & Future Suggestions

1. **ESLint Fast-Refresh Warnings (`src/components/ui/*.jsx`)**: 5 shadcn-style helper files (`badge.jsx`, `button.jsx`, `evervault-card.jsx`, `icon-cloud.jsx`) export non-component helpers alongside components; optional cleanup into `.ts` utility files would achieve zero ESLint warnings.
2. **`react-icon-cloud` Bundle Warning**: `react-icon-cloud` uses `eval` internally (noted by Rollup during Vite build); consider replacing with a static or SVG-based skill cloud if stricter CSP (`unsafe-eval` removal) is targeted later.
3. **Dual `package.json` Dependency Alignment**: Root `package.json` and `server/package.json` maintain separate Express/Mongoose major versions (`5.x`/`9.x` at root vs `4.x`/`8.x` in `server/`). Standardizing `server/` builds around one aligned manifest simplifies long-term upgrades.
4. **`AdminDashboard.tsx` Modular Splitting**: `AdminDashboard-*.js` builds to `617.57 kB`; lazy-loading heavy dashboard tabs (`AiAgent`, `Media`, `Blog`) can further shrink admin bundle size if desired.
