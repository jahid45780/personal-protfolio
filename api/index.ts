import type { IncomingMessage, ServerResponse } from "node:http";
import app from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/database.js";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await connectDatabase();
  app(req as any, res as any);
}
