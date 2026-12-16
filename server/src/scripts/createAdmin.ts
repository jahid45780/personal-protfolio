import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import readline from "node:readline";
import { connectDatabase, isMongoConnected } from "../config/database.js";
import { recordActivity } from "../modules/analytics/analytics.service.js";
import { adminRepo } from "../modules/auth/auth.service.js";
import { strongPasswordSchema } from "../modules/auth/auth.validation.js";

function parseArgs(argv: string[]): {
  name?: string;
  email?: string;
  allowAdditional: boolean;
} {
  let name: string | undefined;
  let email: string | undefined;
  let allowAdditional = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--allow-additional") {
      allowAdditional = true;
    } else if (arg === "--name" && argv[i + 1]) {
      name = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith("--name=")) {
      name = arg.slice(7).trim();
    } else if (arg === "--email" && argv[i + 1]) {
      email = argv[i + 1].trim().toLowerCase();
      i += 1;
    } else if (arg.startsWith("--email=")) {
      email = arg.slice(8).trim().toLowerCase();
    }
  }

  return { name, email, allowAdditional };
}

function askPlainText(promptText: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function askHiddenPassword(promptText: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return askPlainText(promptText);
  }

  return new Promise((resolve, reject) => {
    process.stdout.write(promptText);
    const stdin = process.stdin;
    const wasRaw = Boolean(stdin.isRaw);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";
    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(wasRaw);
      stdin.pause();
    };

    const onData = (char: string) => {
      for (const ch of char) {
        if (ch === "\r" || ch === "\n") {
          process.stdout.write("\n");
          cleanup();
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          process.stdout.write("\n");
          cleanup();
          reject(new Error("Aborted by user"));
          return;
        }
        if (ch === "\u007f" || ch === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        value += ch;
        process.stdout.write("*");
      }
    };

    stdin.on("data", onData);
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  await connectDatabase();

  const existingAdmins = await adminRepo.findAll({ limit: 50 });
  if (existingAdmins.total > 0 && !args.allowAdditional) {
    console.error(
      `[Admin Bootstrap] An administrator account already exists (${existingAdmins.total} found). Pass --allow-additional only if you intentionally want a second admin.`
    );
    process.exitCode = 1;
    return;
  }

  const name = args.name || (await askPlainText("Admin full name: "));
  if (!name || name.length < 2) {
    console.error("[Admin Bootstrap] Name must be at least 2 characters.");
    process.exitCode = 1;
    return;
  }

  const email = (args.email || (await askPlainText("Admin email address: "))).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("[Admin Bootstrap] Please enter a valid email address.");
    process.exitCode = 1;
    return;
  }

  const duplicate = await adminRepo.findOne({ email });
  if (duplicate) {
    console.error(`[Admin Bootstrap] An administrator with email ${email} already exists.`);
    process.exitCode = 1;
    return;
  }

  const envPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  const password = envPassword || (await askHiddenPassword("Password (min 8 chars, upper/lower/digit): "));
  if (!envPassword) {
    const confirm = await askHiddenPassword("Confirm password: ");
    if (password !== confirm) {
      console.error("[Admin Bootstrap] Passwords do not match.");
      process.exitCode = 1;
      return;
    }
  }

  const validation = strongPasswordSchema.safeParse(password);
  if (!validation.success) {
    console.error(
      "[Admin Bootstrap] Weak password:",
      validation.error.issues.map((i) => i.message).join("; ")
    );
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();

  await adminRepo.create({
    name,
    email,
    passwordHash,
    role: "superadmin",
    isActive: true,
    tokenVersion: 0,
    lastLoginAt: null,
    createdAt: now,
  });

  await recordActivity(
    "CLI Admin Bootstrap",
    "Auth",
    email,
    "Administrator account created via CLI bootstrap"
  );

  console.info(`[Admin Bootstrap] Administrator account created for ${email}.`);
}

main()
  .catch((err) => {
    console.error("[Admin Bootstrap] Failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (isMongoConnected()) {
      await mongoose.disconnect().catch(() => {});
    }
  });
