import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "./env.js";

let mongoConnected = false;
let connectPromise: Promise<boolean> | null = null;
let warnedMissingProdUri = false;

export const isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

mongoose.set("bufferCommands", false);

export async function connectDatabase(): Promise<boolean> {
  if (mongoConnected && mongoose.connection.readyState === 1) {
    return true;
  }
  if (connectPromise) {
    return connectPromise;
  }

  if (!env.MONGODB_URI) {
    if (!warnedMissingProdUri) {
      warnedMissingProdUri = true;
      if (isServerlessRuntime && env.isProduction) {
        console.warn(
          "[DB] MONGODB_URI is not configured in serverless production. Persistent data requires MongoDB Atlas; ephemeral /tmp storage will not persist across invocations."
        );
      } else {
        console.info(
          "[DB] MONGODB_URI not set — running with local persistent store (ready for MongoDB Atlas when configured)."
        );
      }
    }
    mongoConnected = false;
    return false;
  }

  connectPromise = (async () => {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 20000,
        maxPoolSize: isServerlessRuntime ? 5 : 10,
      });
      mongoConnected = true;
      console.info("[DB] Connected to MongoDB Atlas successfully.");
      return true;
    } catch (err) {
      mongoConnected = false;
      console.warn(
        "[DB] MongoDB Atlas connection unavailable — using local persistent store fallback:",
        err instanceof Error ? err.message : String(err)
      );
      return false;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    mongoConnected = false;
  }
}

const DATA_DIR = isServerlessRuntime
  ? path.join(os.tmpdir(), "portfolio-data")
  : path.resolve(process.cwd(), "server/.data");
const DB_FILE = path.join(DATA_DIR, "portfolio-store.json");

type StoreMap = Record<string, unknown[]>;

let memoryStore: StoreMap | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readLocalStore(): StoreMap {
  if (memoryStore && fs.existsSync(DB_FILE)) return memoryStore;
  try {
    ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      memoryStore = JSON.parse(raw) as StoreMap;
      return memoryStore;
    }
  } catch {
    // Fallback safely to in-memory map if filesystem is unavailable
  }
  memoryStore = memoryStore || {};
  return memoryStore;
}

export function writeLocalStore(store: StoreMap): void {
  memoryStore = store;
  try {
    ensureDataDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Best-effort disk flush
  }
}
