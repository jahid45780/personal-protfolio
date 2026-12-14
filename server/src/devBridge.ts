import type { IncomingMessage, ServerResponse } from "node:http";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

let initialized = false;
let initPromise: Promise<boolean> | null = null;

async function ensureBackendReady(): Promise<void> {
  if (initialized) return;
  if (!initPromise) {
    initPromise = connectDatabase().finally(() => {
      initialized = true;
    });
  }
  await initPromise;
}

export async function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void
): Promise<void> {
  try {
    await ensureBackendReady();
    app(req as any, res as any, next as any);
  } catch (err) {
    next(err);
  }
}
