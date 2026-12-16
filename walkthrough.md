# Security Summary

A full codebase and runtime security audit of **New_prodfolio-web** (`2026-12-16`) resolved 4 high-severity and 4 medium-severity issues across CORS origin validation, unauthenticated private-data access, stateless JWT revocation, file upload magic-byte verification, password policy enforcement, CLI admin provisioning, prototype-pollution sanitization, and supply-chain dependency hygiene. All automated tests (`8/8` tests in `server/src/tests/audit.test.ts`), static type checks, ESLint checks, production builds, and `bun audit` (`0` vulnerabilities across 648 packages) pass after final edits.

---

## PoC Verification

Each vulnerability fix was verified against an isolated Express runtime (`127.0.0.1`, temporary data directory so production/workspace store `server/.data/portfolio-store.json` remained untouched) using `npm test`:

1. **CORS Wildcard Removal (`server/src/app.ts`)**:
   - Sending `Origin: https://attacker-preview.run.app` to `GET /api/v1/health` returned no `Access-Control-Allow-Origin` header, whereas configured origin `http://localhost:3000` matched cleanly.
2. **Unauthenticated `?all=true` Testimonial Bypass (`server/src/modules/testimonials/testimonial.controller.ts`)**:
   - Unauthenticated `GET /api/v1/testimonials?all=true` omitted admin-created `status: "pending"` items; authenticated `GET /api/v1/testimonials/admin/all` returned them.
3. **Unpublished Draft Project Enumeration (`server/src/modules/projects/project.service.ts`, `project.route.ts`)**:
   - Unauthenticated `GET /api/v1/projects/:id` for a `published: false` project returned `404`; authenticated admin request returned `200`.
4. **JWT Session Revocation (`server/src/modules/auth/auth.service.ts`, `auth.controller.ts`, `auth.middleware.ts`)**:
   - Updating password (`PATCH /api/v1/auth/change-password`) or logging out (`POST /api/v1/auth/logout`) incremented `tokenVersion`, causing immediate `401` rejection when replaying the prior Bearer JWT on `GET /api/v1/auth/me`.
5. **Magic-Byte Upload Verification (`server/src/middlewares/upload.middleware.ts`, `admin.controller.ts`, `resume.controller.ts`)**:
   - Spoofed `fake.png` (`<html><script>...`) and `fake-resume.pdf` (`NOT A REAL PDF FILE`) uploads returned `400` with disk cleanup; valid PNG magic header (`89 50 4E 47 0D 0A 1A 0A`) returned `201`.
6. **Input Sanitization & DARKVENCE Isolation (`server/src/utils/sanitize.ts`, `server/src/modules/aiAgent/aiKnowledge.service.ts`)**:
   - `sanitizePlainObject` stripped `$gt`, `profile.role`, `__proto__`, `constructor`, and `prototype`; `retrieveGroundedContext` included Education/Skills while excluding injected DARKVENCE experience records; `redactSensitiveOutput` masked `AIza...` and `Bearer ...` secrets.
7. **CLI Admin Bootstrap (`server/src/scripts/createAdmin.ts`)**:
   - Running `tsx server/src/scripts/createAdmin.ts` in an isolated workspace provisioned a bcrypt-hashed `superadmin` (`tokenVersion: 0`) and exited non-zero on duplicate invocation without `--allow-additional`.
8. **Dependency Supply Chain (`package.json`, `bun.lock`)**:
   - Removed unused `create-react-router` and ran `bun install && bun audit` (`No vulnerabilities found (checked 648 packages)`).
