import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, describe, it } from "node:test";

const REPO_ROOT = process.cwd();

let tempWorkDir = "";
let server: http.Server;
let baseUrl = "";

let sanitizePlainObject: typeof import("../utils/sanitize.js").sanitizePlainObject;
let isSafeHttpOrRelativeUrl: typeof import("../utils/sanitize.js").isSafeHttpOrRelativeUrl;
let containsBlockedCompanyData: typeof import("../modules/aiAgent/aiKnowledge.service.js").containsBlockedCompanyData;
let retrieveGroundedContext: typeof import("../modules/aiAgent/aiKnowledge.service.js").retrieveGroundedContext;
let redactSensitiveOutput: typeof import("../modules/aiAgent/aiKnowledge.service.js").redactSensitiveOutput;

async function jsonRequest(
  pathname: string,
  options: RequestInit & { headers?: Record<string, string> } = {}
) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const text = await res.text();
  let body: Record<string, any> = {};
  try {
    body = text ? (JSON.parse(text) as Record<string, any>) : {};
  } catch {
    body = { raw: text };
  }
  return { status: res.status, headers: res.headers, body, raw: text };
}

before(async () => {
  tempWorkDir = fs.mkdtempSync(path.join(os.tmpdir(), "prodfolio-audit-"));

  // Force isolated local persistent store inside tempWorkDir without touching real workspace data
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = "";
  process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-chars-long";
  process.env.CLIENT_URL = "http://localhost:3000";
  process.env.APP_URL = "https://mdjahid-hossaion.vercel.app";
  process.env.ADMIN_SETUP_CODE = "";
  process.chdir(tempWorkDir);

  const [{ default: app }, { connectDatabase }, sanitizeMod, aiKnowledgeMod] =
    await Promise.all([
      import("../app.js"),
      import("../config/database.js"),
      import("../utils/sanitize.js"),
      import("../modules/aiAgent/aiKnowledge.service.js"),
    ]);

  sanitizePlainObject = sanitizeMod.sanitizePlainObject;
  isSafeHttpOrRelativeUrl = sanitizeMod.isSafeHttpOrRelativeUrl;
  containsBlockedCompanyData = aiKnowledgeMod.containsBlockedCompanyData;
  retrieveGroundedContext = aiKnowledgeMod.retrieveGroundedContext;
  redactSensitiveOutput = aiKnowledgeMod.redactSensitiveOutput;

  await connectDatabase();

  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (addr && typeof addr !== "string") {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve) => {
    if (!server) return resolve();
    server.close(() => resolve());
  });
  process.chdir(REPO_ROOT);
  if (tempWorkDir && fs.existsSync(tempWorkDir)) {
    fs.rmSync(tempWorkDir, { recursive: true, force: true });
  }
});

describe("New_prodfolio-web Security, API, and Architecture Audit Suite", () => {
  let adminToken = "";

  it("exposes /api/v1/health with security headers and canonical /robots.txt + /sitemap.xml", async () => {
    const health = await jsonRequest("/api/v1/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);
    assert.equal(health.body.status, "ok");
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");

    const robots = await fetch(`${baseUrl}/robots.txt`);
    const robotsTxt = await robots.text();
    assert.equal(robots.status, 200);
    assert.match(robotsTxt, /Disallow:\s*\/admin/);
    assert.match(robotsTxt, /^Sitemap:\s*https?:\/\/.+\/sitemap\.xml$/m);

    const sitemap = await fetch(`${baseUrl}/sitemap.xml`);
    const sitemapXml = await sitemap.text();
    assert.equal(sitemap.status, 200);
    assert.match(sitemapXml, /<loc>https?:\/\/.+\/<\/loc>/);
    assert.match(sitemapXml, /<loc>https?:\/\/.+\/projects<\/loc>/);
  });

  it("blocks unauthorized cross-origin wildcard origins such as *.run.app", async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: "https://attacker-preview.run.app" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("access-control-allow-origin"), null);

    const allowedRes = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: "http://localhost:3000" },
    });
    assert.equal(allowedRes.headers.get("access-control-allow-origin"), "http://localhost:3000");
  });

  it("sanitizes NoSQL operator keys, dot-notation, prototype pollution keys, and unsafe URLs", () => {
    const cleaned = sanitizePlainObject({
      name: "Jahid",
      $gt: "",
      "profile.role": "admin",
      __proto__: { polluted: true },
      constructor: { bad: true },
      prototype: { bad: true },
      nested: { $ne: null, safe: "ok" },
    }) as Record<string, any>;

    assert.equal(cleaned.name, "Jahid");
    assert.equal("$gt" in cleaned, false);
    assert.equal("profile.role" in cleaned, false);
    assert.equal(Object.prototype.hasOwnProperty.call(cleaned, "__proto__"), false);
    assert.equal(Object.prototype.hasOwnProperty.call(cleaned, "constructor"), false);
    assert.equal(Object.prototype.hasOwnProperty.call(cleaned, "prototype"), false);
    assert.deepEqual(cleaned.nested, { safe: "ok" });

    assert.equal(isSafeHttpOrRelativeUrl("https://github.com/jahid45780"), true);
    assert.equal(isSafeHttpOrRelativeUrl("/projects"), true);
    assert.equal(isSafeHttpOrRelativeUrl("//evil.example"), false);
    assert.equal(isSafeHttpOrRelativeUrl("javascript:alert(1)"), false);
  });

  it("enforces strong passwords, locks second setup, invalidates tokens on password change and logout", async () => {
    const statusRes = await jsonRequest("/api/v1/auth/setup-status");
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.needsSetup, true);

    // Reject weak password during setup
    const weakSetup = await jsonRequest("/api/v1/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Admin",
        email: "admin@example.com",
        password: "password123",
      }),
    });
    assert.equal(weakSetup.status, 400);

    // Valid strong password succeeds
    const validSetup = await jsonRequest("/api/v1/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "MD Jahid Hossain",
        email: "admin@example.com",
        password: "StrongPassword123!",
      }),
    });
    assert.equal(validSetup.status, 201);
    const initialToken = String(validSetup.body.data.token);
    assert.ok(initialToken.length > 20);

    // Second setup attempt must be forbidden
    const secondSetup = await jsonRequest("/api/v1/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rogue Admin",
        email: "rogue@example.com",
        password: "StrongPassword123!",
      }),
    });
    assert.equal(secondSetup.status, 403);

    // Protected route works with initial token
    const meOk = await jsonRequest("/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${initialToken}` },
    });
    assert.equal(meOk.status, 200);
    assert.equal(meOk.body.data.email, "admin@example.com");

    // Changing password increments tokenVersion and invalidates prior JWT
    const changeRes = await jsonRequest("/api/v1/auth/change-password", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${initialToken}`,
      },
      body: JSON.stringify({
        currentPassword: "StrongPassword123!",
        newPassword: "UpdatedPassword456!",
      }),
    });
    assert.equal(changeRes.status, 200);

    const oldTokenAfterChange = await jsonRequest("/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${initialToken}` },
    });
    assert.equal(oldTokenAfterChange.status, 401);

    // Login with updated password returns valid token
    const loginRes = await jsonRequest("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@example.com",
        password: "UpdatedPassword456!",
      }),
    });
    assert.equal(loginRes.status, 200);
    const sessionToken = String(loginRes.body.data.token);

    // Logout revokes token immediately via tokenVersion increment
    const logoutRes = await jsonRequest("/api/v1/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogoutMe = await jsonRequest("/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    assert.equal(afterLogoutMe.status, 401);

    // Fresh login for subsequent admin API tests
    const reloginRes = await jsonRequest("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@example.com",
        password: "UpdatedPassword456!",
      }),
    });
    assert.equal(reloginRes.status, 200);
    adminToken = String(reloginRes.body.data.token);
  });

  it("blocks unauthenticated admin/private data access (?all=true testimonials & unpublished projects)", async () => {
    const noAuthOverview = await jsonRequest("/api/v1/admin/overview");
    assert.equal(noAuthOverview.status, 401);

    // Create a pending testimonial as admin
    const submitRes = await jsonRequest("/api/v1/testimonials", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: "Pending Client",
        role: "Founder",
        quote: "Pending review should never appear publicly before approval.",
        rating: 5,
        status: "pending",
      }),
    });
    assert.equal(submitRes.status, 201);

    // Unauthenticated caller passing ?all=true MUST NOT see pending testimonials
    const publicAllTestimonials = await jsonRequest("/api/v1/testimonials?all=true");
    assert.equal(publicAllTestimonials.status, 200);
    const items = publicAllTestimonials.body.data as Array<Record<string, any>>;
    assert.equal(Array.isArray(items), true);
    assert.equal(
      items.some((t) => t.name === "Pending Client" || t.status !== "approved"),
      false
    );

    // Authenticated admin CAN see pending testimonials on /testimonials/admin/all
    const adminTestimonials = await jsonRequest("/api/v1/testimonials/admin/all", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminTestimonials.status, 200);
    const adminItems = adminTestimonials.body.data as Array<Record<string, any>>;
    assert.equal(
      adminItems.some((t) => t.name === "Pending Client"),
      true
    );

    // Create an unpublished draft project as admin
    const draftProjectRes = await jsonRequest("/api/v1/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: "Secret Internal Draft Project",
        description: "Draft description only for admins.",
        type: "fullstack",
        tags: ["TypeScript"],
        published: false,
      }),
    });
    assert.equal(draftProjectRes.status, 201);
    const draftId = String(draftProjectRes.body.data._id);

    // Public single-project fetch must return 404 for unpublished project
    const publicDraftFetch = await jsonRequest(`/api/v1/projects/${draftId}`);
    assert.equal(publicDraftFetch.status, 404);

    // Admin single-project fetch succeeds
    const adminDraftFetch = await jsonRequest(`/api/v1/projects/${draftId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminDraftFetch.status, 200);
    assert.equal(adminDraftFetch.body.data.title, "Secret Internal Draft Project");
  });

  it("rejects spoofed file uploads via magic-byte validation and accepts valid PNG/PDF files", async () => {
    // 1. Spoofed .png containing plain text
    const badForm = new FormData();
    badForm.append(
      "file",
      new Blob(["<html><script>alert(1)</script></html>"], { type: "image/png" }),
      "fake.png"
    );
    const badUpload = await jsonRequest("/api/v1/admin/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: badForm,
    });
    assert.equal(badUpload.status, 400);

    // 2. Valid minimal PNG signature
    const validPngBytes = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const goodForm = new FormData();
    goodForm.append("file", new Blob([validPngBytes], { type: "image/png" }), "valid.png");
    const goodUpload = await jsonRequest("/api/v1/admin/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: goodForm,
    });
    assert.equal(goodUpload.status, 201);
    assert.match(String(goodUpload.body.data.url), /^\/uploads\/media-.*\.png$/);

    // 3. Spoofed PDF resume
    const badPdfForm = new FormData();
    badPdfForm.append(
      "resume",
      new Blob(["NOT A REAL PDF FILE"], { type: "application/pdf" }),
      "fake-resume.pdf"
    );
    const badPdfUpload = await jsonRequest("/api/v1/resume/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: badPdfForm,
    });
    assert.equal(badPdfUpload.status, 400);
  });

  it("retrieves personal CMS categories in Jahid AI while isolating DARKVENCE and redacting credentials", async () => {
    assert.equal(containsBlockedCompanyData("Business Development at DARKVENCE"), true);
    assert.equal(containsBlockedCompanyData("Full-Stack MERN Engineering"), false);

    // Add a DARKVENCE experience entry via admin API and ensure AI context excludes it
    await jsonRequest("/api/v1/experiences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: "Business Development Manager",
        company: "DARKVENCE",
        websiteUrl: "https://darkvence.com",
        period: "2025 - Present",
        description: "DARKVENCE business growth role",
        published: true,
      }),
    });

    await jsonRequest("/api/v1/education", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        degree: "BSc in Computer Engineering",
        school: "Prime University",
        period: "2025 - 2029",
        achievements: ["Full-Stack Architecture"],
        published: true,
      }),
    });

    const ctx = await retrieveGroundedContext("education skills services projects darkvence");
    assert.equal(/darkvence/i.test(ctx.formattedContext), false);
    assert.equal(
      ctx.chunks.some((c) => c.category === "education" || c.category === "skills"),
      true
    );

    const redacted = redactSensitiveOutput(
      "Key AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz123456 and Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
    );
    assert.equal(redacted.includes("AIzaSy"), false);
    assert.equal(redacted.includes("eyJhbGciOi"), false);
    assert.match(redacted, /\[REDACTED_CREDENTIAL\]/);
    assert.match(redacted, /Bearer \[REDACTED_TOKEN\]/);
  });

  it("tries Groq before OpenRouter and keeps all provider attempts within the request budget", async () => {
    const { generateReplyWithAdapter } = await import(
      "../modules/aiAgent/aiProvider.adapter.js"
    );
    const order: string[] = [];
    const allocatedTimeouts: number[] = [];
    const makeAdapter = (
      id: "groq" | "openrouter" | "gemini",
      succeeds: boolean,
      delayForTimeout = false
    ) => ({
      id,
      isConfigured: () => true,
      generate: async (input: {
        timeoutMs: number;
      }) => {
        order.push(id);
        allocatedTimeouts.push(input.timeoutMs);
        if (delayForTimeout) {
          await new Promise((resolve) => setTimeout(resolve, input.timeoutMs));
        }
        return {
          ok: succeeds,
          status: succeeds ? "ok" as const : "unavailable" as const,
          text: succeeds ? `${id} response` : undefined,
          provider: id,
          modelId: `${id}-test-model`,
        };
      },
    });
    const input = {
      provider: "gemini" as const,
      modelId: "gemini-test-model",
      systemInstruction: "Use verified portfolio information.",
      conversationTurns: [],
      userMessage: "Who is MD Jahid Hossain?",
      timeoutMs: 9000,
      maxResponseLength: 300,
    };

    const fallbackResult = await generateReplyWithAdapter(input, {
      groq: makeAdapter("groq", false),
      openrouter: makeAdapter("openrouter", true),
      gemini: makeAdapter("gemini", true),
    });
    assert.equal(fallbackResult.ok, true);
    assert.equal(fallbackResult.provider, "openrouter");
    assert.deepEqual(order, ["groq", "openrouter"]);

    order.length = 0;
    allocatedTimeouts.length = 0;
    const boundedInput = { ...input, timeoutMs: 600 };
    const startedAt = Date.now();
    const exhaustedResult = await generateReplyWithAdapter(boundedInput, {
      groq: makeAdapter("groq", false, true),
      openrouter: makeAdapter("openrouter", false, true),
      gemini: makeAdapter("gemini", false, true),
    });
    const elapsedMs = Date.now() - startedAt;

    assert.equal(exhaustedResult.ok, false);
    assert.deepEqual(order, ["groq", "openrouter", "gemini"]);
    assert.ok(allocatedTimeouts.every((timeout) => timeout > 0));
    assert.ok(allocatedTimeouts.reduce((total, timeout) => total + timeout, 0) <= boundedInput.timeoutMs);
    assert.ok(elapsedMs < 1500);
  });

  it("validates createAdmin CLI bootstrap script in an isolated store", () => {
    const cliDir = fs.mkdtempSync(path.join(os.tmpdir(), "prodfolio-cli-"));
    try {
      const tsxCli = path.join(REPO_ROOT, "node_modules/tsx/dist/cli.mjs");
      const scriptPath = path.join(REPO_ROOT, "server/src/scripts/createAdmin.ts");

      const output = execFileSync(
        process.execPath,
        [tsxCli,
          scriptPath,
          "--name",
          "CLI Admin",
          "--email",
          "cli-admin@example.com",
        ],
        {
          cwd: cliDir,
          env: {
            ...process.env,
            MONGODB_URI: "",
            ADMIN_BOOTSTRAP_PASSWORD: "CliStrongPassword123!",
          },
          encoding: "utf8",
        }
      );

      assert.match(output, /Administrator account created for cli-admin@example\.com/);

      const storeFile = path.join(cliDir, "server/.data/portfolio-store.json");
      assert.equal(fs.existsSync(storeFile), true);
      const parsed = JSON.parse(fs.readFileSync(storeFile, "utf8")) as {
        admins?: Array<Record<string, any>>;
      };
      assert.equal(parsed.admins?.length, 1);
      assert.equal(parsed.admins?.[0]?.email, "cli-admin@example.com");
      assert.equal(parsed.admins?.[0]?.tokenVersion, 0);
      assert.ok(String(parsed.admins?.[0]?.passwordHash).startsWith("$2"));

      // Running a second time without --allow-additional must fail cleanly
      assert.throws(() => {
        execFileSync(
          process.execPath,
          [tsxCli, scriptPath, "--name", "Second Admin", "--email", "second@example.com"],
          {
            cwd: cliDir,
            env: {
              ...process.env,
              MONGODB_URI: "",
              ADMIN_BOOTSTRAP_PASSWORD: "CliStrongPassword123!",
            },
            encoding: "utf8",
            stdio: "pipe",
          }
        );
      });
    } finally {
      fs.rmSync(cliDir, { recursive: true, force: true });
    }
  });

  it("handles Express 5 validated query routes and Vercel serverless entrypoint handler", async () => {
    // Express 5 read-only req.query validation checks
    const projQuery = await jsonRequest("/api/v1/projects?type=fullstack&limit=5");
    assert.equal(projQuery.status, 200);
    assert.equal(projQuery.body.success, true);

    const blogQuery = await jsonRequest("/api/v1/blog?limit=5");
    assert.equal(blogQuery.status, 200);
    assert.equal(blogQuery.body.success, true);

    const aiKnowledgeQuery = await jsonRequest(
      "/api/v1/admin/ai-agent/knowledge?category=skills",
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );
    assert.equal(aiKnowledgeQuery.status, 200);
    assert.equal(aiKnowledgeQuery.body.success, true);

    // Verify Vercel serverless entrypoint api/index.ts serves requests cleanly
    const handlerPath = path.join(REPO_ROOT, "api/index.ts");
    const { default: vercelHandler } = await import(pathToFileURL(handlerPath).href);
    const serverlessHttp = http.createServer((req, res) => {
      void vercelHandler(req, res);
    });

    await new Promise<void>((resolve) => {
      serverlessHttp.listen(0, "127.0.0.1", () => resolve());
    });

    try {
      const addr = serverlessHttp.address();
      assert.ok(addr && typeof addr !== "string");
      const slHealth = await fetch(`http://127.0.0.1:${addr.port}/api/v1/health`);
      assert.equal(slHealth.status, 200);
      const slBody = (await slHealth.json()) as Record<string, any>;
      assert.equal(slBody.status, "ok");
    } finally {
      await new Promise<void>((resolve) => serverlessHttp.close(() => resolve()));
    }
  });
});
