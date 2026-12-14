import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "./env.js";

let connectionAttempted = false;
let mongoConnected = false;

mongoose.set("bufferCommands", false);

export async function connectDatabase(): Promise<boolean> {
  if (mongoConnected && mongoose.connection.readyState === 1) {
    return true;
  }
  if (connectionAttempted && !env.MONGODB_URI) {
    return false;
  }
  connectionAttempted = true;

  if (!env.MONGODB_URI) {
    console.info("[DB] MONGODB_URI not set — running with local persistent store (ready for MongoDB Atlas when configured).");
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
      socketTimeoutMS: 20000,
      maxPoolSize: 10,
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
  }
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

const DATA_DIR = path.resolve(process.cwd(), "server/.data");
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
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      memoryStore = JSON.parse(raw) as StoreMap;
      return memoryStore;
    } catch {
      memoryStore = {};
      return memoryStore;
    }
  }
  memoryStore = {};
  return memoryStore;
}

export function writeLocalStore(store: StoreMap): void {
  memoryStore = store;
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), "utf-8");
}
