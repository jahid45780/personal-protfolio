import type { IncomingMessage, ServerResponse } from "node:http";
import app from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/database.js";
import { env } from "../server/src/config/env.js";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const databaseReady = await connectDatabase();
  if (process.env.VERCEL && env.isProduction && !databaseReady) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({
      success: false,
      statusCode: 503,
      message: "Persistent database service is unavailable.",
    }));
    return;
  }
  app(req as any, res as any);
}
