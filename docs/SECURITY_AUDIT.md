# Security Audit Report — New_prodfolio-web

**Audit Date**: 2026-12-16  
**Project**: `New_prodfolio-web` (React 18 + Vite 6 + Express + TypeScript + Mongoose)  
**Scope**: Full static review, dependency audit, authentication & session lifecycle, RBAC access controls, CORS/TLS/HTTP headers, file uploads, database sanitization, AI prompt/output safety, and live automated security regression testing.

---

## 1. Audited Areas

1. **Dependencies & Supply Chain**: `package.json`, `server/package.json`, `bun.lock`, `bun audit`.
2. **Authentication, Password Policy & Token Lifecycle**: `server/src/modules/auth/*`, `server/src/middlewares/auth.middleware.ts`, `server/src/modules/siteSettings/siteSettings.controller.ts`, `server/src/scripts/createAdmin.ts`, `src/context/AuthContext.tsx`, `src/components/admin/AdminLoginPage.tsx`.
3. **CORS, Security Headers, Timeouts & Error Handling**: `server/src/app.ts`, `server/src/server.ts`, `server/src/config/env.ts`, `server/src/middlewares/error.middleware.ts`.
4. **Authorization & Data Exposure Boundaries**: `testimonials`, `projects`, `blog`, `admin`, `messages`, `analytics`, `aiAgent`.
5. **File Upload Pipeline**: `server/src/middlewares/upload.middleware.ts`, `server/src/modules/admin/admin.controller.ts`, `server/src/modules/resume/resume.controller.ts`.
6. **Input Validation & Sanitization**: `server/src/utils/sanitize.ts`, Zod schemas across `server/src/modules/**/*.validation.ts`.
7. **AI Agent Security & Grounding**: `server/src/modules/aiAgent/aiKnowledge.service.ts`, `server/src/modules/aiAgent/aiAgent.service.ts`.

---

## 2. Vulnerabilities Discovered & Remediated

### [HIGH] V-01 — Wildcard CORS Origin (`*.run.app`) Allowed Any Cloud Run Subdomain
- **Location**: `server/src/app.ts`
- **Root Cause**: The CORS origin callback permitted any origin ending with `.run.app` alongside configured origins while `credentials: true` was enabled. Any third-party hosted app on `.run.app` could make credentialed cross-origin API requests.
- **Fix Applied**: Removed the wildcard `.endsWith(".run.app")` rule. Cross-origin access is now restricted strictly to `CLIENT_URL`, `APP_URL`, and `CORS_ORIGINS`, plus local development origins (`localhost:3000`, `127.0.0.1:3000`, `localhost:5173`, `localhost:4173`) only when `NODE_ENV !== "production"`.
- **Verification**: Verified in `server/src/tests/audit.test.ts` (`Origin: https://attacker-preview.run.app` receives no `Access-Control-Allow-Origin` header).

### [HIGH] V-02 — Unauthenticated Testimonial Leak via `?all=true` Query Parameter
- **Location**: `server/src/modules/testimonials/testimonial.controller.ts`
- **Root Cause**: `listTestimonialsController` evaluated `Boolean(req.admin) || req.query.all === "true"`, allowing any anonymous visitor to query `GET /api/v1/testimonials?all=true` and retrieve `pending` or `hidden` testimonials.
- **Fix Applied**: Removed the `|| req.query.all === "true"` fallback so public callers strictly receive `approved` testimonials, while `/api/v1/testimonials/admin/all` (protected by `protect` + `requireRole`) serves full lists to authenticated admins.
- **Verification**: Automated test confirms `GET /api/v1/testimonials?all=true` excludes `pending` testimonials while `GET /api/v1/testimonials/admin/all` returns them to an authenticated admin.

### [HIGH] V-03 — Direct ID Enumeration of Unpublished Draft Projects (`GET /api/v1/projects/:id`)
- **Location**: `server/src/modules/projects/project.service.ts`, `project.controller.ts`, `project.route.ts`
- **Root Cause**: `getProjectById` returned any project matching `_id` without checking `published: false`, and `GET /projects/:id` did not parse optional admin authentication.
- **Fix Applied**: Attached `optionalProtect` to `GET /projects` and `GET /projects/:id`, and updated `getProjectById(id, includeUnpublished)` to throw `404` when `published === false` for unauthenticated callers.
- **Verification**: Automated test confirms unpublished draft projects return `404` publicly and `200` with a valid admin Bearer token.

### [HIGH] V-04 — Stateless JWTs Remained Valid After Logout or Password Change
- **Location**: `server/src/modules/auth/auth.model.ts`, `auth.service.ts`, `auth.controller.ts`, `auth.middleware.ts`, `siteSettings.controller.ts`
- **Root Cause**: Issued JWTs had no server-side revocation mechanism; logging out or changing an admin password did not invalidate previously issued tokens.
- **Fix Applied**: Added `tokenVersion` to admin records and JWT claims, implemented `verifyAdminJwt()` (checks JWT signature, `isActive !== false`, and exact DB `tokenVersion`), incremented `tokenVersion` on both `changeAdminPassword()` and `logoutController` (`revokeAdminTokens()`), and routed `protect`, `optionalProtect`, and `hasValidAdminBearer` through `verifyAdminJwt()`.
- **Verification**: Automated test confirms old JWTs immediately return `401` after `PATCH /auth/change-password` and after `POST /auth/logout`.

### [MEDIUM] V-05 — Spoofable File Uploads Relied Solely on Client MIME/Extension Headers
- **Location**: `server/src/middlewares/upload.middleware.ts`, `admin.controller.ts`, `resume.controller.ts`, `server/src/app.ts`
- **Root Cause**: Multer checked client-supplied `mimetype` and filename extension without inspecting actual file content bytes; `resume.controller.ts` also bypassed shared upload finalization.
- **Fix Applied**: Implemented `validateUploadedFileSignature()` checking real magic bytes (`JPEG`, `PNG`, `GIF`, `WebP`, `%PDF-`, `MP4/MOV ftyp`, `WebM`, `OGV`, and UTF-8 non-binary/non-`<script>` subtitle validation) with immediate disk cleanup on failure; unified `resume.controller.ts` onto `finalizeUploadedAsset()`; blocked `.html`/`.htm`/`.svg`/`.js` and enforced `X-Content-Type-Options: nosniff` + `dotfiles: "deny"` on `/uploads`.
- **Verification**: Automated test confirms fake `.png` and fake `.pdf` uploads are rejected (`400`) while valid PNG signatures succeed (`201`).

### [MEDIUM] V-06 — Weak Password Policy & Missing CLI Admin Bootstrap
- **Location**: `server/src/modules/auth/auth.validation.ts`, `server/src/scripts/createAdmin.ts`, `src/components/admin/AdminLoginPage.tsx`
- **Root Cause**: Setup/change-password accepted arbitrary 8-character strings without complexity rules, and initial admin creation was only exposed via browser UI.
- **Fix Applied**: Added `strongPasswordSchema` (8–128 chars, uppercase, lowercase, digit) to both `setupAdminSchema` and `changePasswordSchema`, aligned `AdminLoginPage.tsx` hints/autocomplete attributes, and added CLI bootstrap script `npm run admin:create` with masked TTY password entry and bcrypt cost 12.
- **Verification**: Verified weak password rejection (`400`) and CLI bootstrap isolation tests pass.

### [MEDIUM] V-07 — Prototype-Pollution Keys Retained & Production Stack/Error Messages Exposed
- **Location**: `server/src/utils/sanitize.ts`, `server/src/middlewares/error.middleware.ts`, `server/src/server.ts`, `server/src/config/env.ts`
- **Root Cause**: `sanitizePlainObject` stripped `$` and `.` keys but allowed `__proto__`, `constructor`, and `prototype`; `error.middleware.ts` forwarded raw internal `500` `err.message`; Node HTTP server lacked explicit Slowloris `requestTimeout`/`headersTimeout`; and missing `JWT_SECRET` in production did not log a warning.
- **Fix Applied**: Blocked prototype-pollution keys in `sanitizePlainObject()`, suppressed raw internal `500` messages in production, configured `requestTimeout = 30_000`, `headersTimeout = 15_000`, `keepAliveTimeout = 65_000`, and logged explicit production warning if `JWT_SECRET` is missing or short.
- **Verification**: Verified `sanitizePlainObject()` strips prototype keys and `NODE_ENV=test` / production checks run cleanly.

### [MEDIUM] V-08 — Transitive Dependency Vulnerabilities via Unused `create-react-router`
- **Location**: `package.json`, `bun.lock`
- **Root Cause**: Unused package `create-react-router@^7.1.1` pulled vulnerable `basic-ftp` (1 high, 3 moderate advisories) and `glob` (moderate) into `bun audit`.
- **Fix Applied**: Removed `create-react-router` from `package.json` and refreshed lockfile via `bun install`.
- **Verification**: `bun audit` reported `No vulnerabilities found (checked 648 packages)`.

---

## 3. Remaining Operational Risks & Recommendations

1. **In-Memory Rate Limiting in Multi-Instance Deployments**: `express-rate-limit` and AI per-minute chat buckets currently store state in process memory. If scaling horizontally behind a load balancer, configure a shared Redis store.
2. **Local JSON Fallback File Permissions**: When `MONGODB_URI` is unset, data persists in `server/.data/portfolio-store.json`. Always configure `MONGODB_URI` + `JWT_SECRET` (32+ chars) in production and verify `.gitignore` protects `.env` and `server/.data/`.
3. **Browser-Side CSP**: Express disables Helmet's strict `contentSecurityPolicy` (`contentSecurityPolicy: false`) to permit configurable GA4/Meta/GTM snippets and external image/video embeds. If tracking scripts are fixed, tighten CSP `script-src` / `img-src` / `media-src` headers at the edge proxy.
4. **Upgrade `express-rate-limit` Syntax**: Address the `WRN_ERL_DEPRECATED_DEFAULT_EXPORT` Node warning in `server/src/middlewares/rateLimit.middleware.ts` by switching to named `{ rateLimit }` import before upgrading major versions.
