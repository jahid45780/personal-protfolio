import crypto from "node:crypto";
import mongoose, { Model } from "mongoose";
import { isMongoConnected, readLocalStore, writeLocalStore } from "../config/database.js";

export interface QueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  searchFields?: string[];
  filter?: Record<string, unknown>;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type EntityRecord = {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
};

function generateId(): string {
  return crypto.randomBytes(12).toString("hex");
}

function normalizeDoc<T>(doc: unknown): T & EntityRecord {
  const plain =
    doc && typeof (doc as { toObject?: () => unknown }).toObject === "function"
      ? ((doc as { toObject: () => Record<string, unknown> }).toObject())
      : ({ ...(doc as Record<string, unknown>) });

  if (plain._id !== undefined) {
    plain._id = String(plain._id);
  }
  return plain as T & EntityRecord;
}

export class Repository<T extends Record<string, unknown>> {
  private readonly model: Model<any>;
  private readonly collectionKey: string;
  private readonly seedData: T[];
  private seededMongo = false;
  private mongoSeedPromise: Promise<void> | null = null;

  constructor(model: Model<any>, collectionKey: string, seedData: T[] = []) {
    this.model = model;
    this.collectionKey = collectionKey;
    this.seedData = seedData;
  }

  private ensureLocalSeed(): Array<T & EntityRecord> {
    const store = readLocalStore();
    if (!store[this.collectionKey]) {
      const now = new Date().toISOString();
      store[this.collectionKey] = this.seedData.map((item) => ({
        ...structuredClone(item),
        _id: (item as { _id?: string })._id || generateId(),
        createdAt: (item as { createdAt?: string }).createdAt || now,
        updatedAt: (item as { updatedAt?: string }).updatedAt || now,
      }));
      writeLocalStore(store);
    }
    return store[this.collectionKey] as Array<T & EntityRecord>;
  }

  private saveLocalCollection(items: Array<T & EntityRecord>): void {
    const store = readLocalStore();
    store[this.collectionKey] = items;
    writeLocalStore(store);
  }

  async ensureMongoSeed(): Promise<void> {
    if (!isMongoConnected() || this.seededMongo || this.seedData.length === 0) return;
    if (this.mongoSeedPromise) {
      return this.mongoSeedPromise;
    }

    this.mongoSeedPromise = (async () => {
      try {
        const count = await this.model.countDocuments();
        if (count === 0) {
          await this.model.insertMany(this.seedData);
        }
        this.seededMongo = true;
      } finally {
        this.mongoSeedPromise = null;
      }
    })();

    return this.mongoSeedPromise;
  }

  async findAll(options: QueryOptions = {}): Promise<PaginatedResult<T & EntityRecord>> {
    const page = Math.max(1, Number(options.page || 1));
    const limit = Math.min(100, Math.max(1, Number(options.limit || 50)));
    const sortBy = options.sortBy || "createdAt";
    const sortDir = options.sortOrder === "asc" ? 1 : -1;

    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      const mongoFilter: Record<string, unknown> = { ...(options.filter || {}) };
      if (options.search && options.searchFields?.length) {
        const escaped = options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(escaped, "i");
        mongoFilter.$or = options.searchFields.map((field) => ({ [field]: regex }));
      }
      const [docs, total] = await Promise.all([
        this.model
          .find(mongoFilter)
          .sort({ [sortBy]: sortDir })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        this.model.countDocuments(mongoFilter),
      ]);
      return {
        items: docs.map((d) => normalizeDoc<T>(d)),
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      };
    }

    let items = [...this.ensureLocalSeed()];
    if (options.filter) {
      for (const [key, val] of Object.entries(options.filter)) {
        if (val !== undefined && val !== "") {
          items = items.filter((item) => item[key] === val);
        }
      }
    }

    if (options.search && options.searchFields?.length) {
      const q = options.search.toLowerCase();
      items = items.filter((item) =>
        options.searchFields!.some((field) => {
          const v = item[field];
          if (Array.isArray(v)) {
            return v.some((sub) => String(sub).toLowerCase().includes(q));
          }
          return String(v ?? "").toLowerCase().includes(q);
        })
      );
    }

    items.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      if (av === bv) return 0;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * sortDir;
      }
      return String(av).localeCompare(String(bv)) * sortDir;
    });

    const total = items.length;
    const paged = items.slice((page - 1) * limit, page * limit);
    return {
      items: paged,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findOne(filter: Record<string, unknown>): Promise<(T & EntityRecord) | null> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      const doc = await this.model.findOne(filter).lean();
      return doc ? normalizeDoc<T>(doc) : null;
    }

    const items = this.ensureLocalSeed();
    const match = items.find((item) =>
      Object.entries(filter).every(([k, v]) => item[k] === v)
    );
    return match ? { ...match } : null;
  }

  async findById(id: string): Promise<(T & EntityRecord) | null> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const doc = await this.model.findById(id).lean();
      return doc ? normalizeDoc<T>(doc) : null;
    }

    const items = this.ensureLocalSeed();
    const found = items.find((i) => i._id === id);
    return found ? { ...found } : null;
  }

  async create(payload: Partial<T>): Promise<T & EntityRecord> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      const created = await this.model.create(payload);
      return normalizeDoc<T>(created);
    }

    const items = this.ensureLocalSeed();
    const now = new Date().toISOString();
    const record = {
      ...structuredClone(payload),
      _id: generateId(),
      createdAt: now,
      updatedAt: now,
    } as T & EntityRecord;
    items.push(record);
    this.saveLocalCollection(items);
    return { ...record };
  }

  async updateById(id: string, payload: Partial<T>): Promise<(T & EntityRecord) | null> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const updated = await this.model
        .findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true })
        .lean();
      return updated ? normalizeDoc<T>(updated) : null;
    }

    const items = this.ensureLocalSeed();
    const idx = items.findIndex((i) => i._id === id);
    if (idx === -1) return null;
    const updated = {
      ...items[idx],
      ...structuredClone(payload),
      _id: items[idx]._id,
      updatedAt: new Date().toISOString(),
    } as T & EntityRecord;
    items[idx] = updated;
    this.saveLocalCollection(items);
    return { ...updated };
  }

  async upsertOne(filter: Record<string, unknown>, payload: Partial<T>): Promise<T & EntityRecord> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      const updated = await this.model
        .findOneAndUpdate(filter, { $set: payload }, { new: true, upsert: true, runValidators: true })
        .lean();
      return normalizeDoc<T>(updated);
    }

    const items = this.ensureLocalSeed();
    const idx = items.findIndex((item) =>
      Object.entries(filter).every(([k, v]) => item[k] === v)
    );
    const now = new Date().toISOString();
    if (idx === -1) {
      const created = {
        ...structuredClone(filter),
        ...structuredClone(payload),
        _id: generateId(),
        createdAt: now,
        updatedAt: now,
      } as T & EntityRecord;
      items.push(created);
      this.saveLocalCollection(items);
      return { ...created };
    }
    const merged = {
      ...items[idx],
      ...structuredClone(payload),
      _id: items[idx]._id,
      updatedAt: now,
    } as T & EntityRecord;
    items[idx] = merged;
    this.saveLocalCollection(items);
    return { ...merged };
  }

  async deleteById(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const deleted = await this.model.findByIdAndDelete(id);
      return Boolean(deleted);
    }

    const items = this.ensureLocalSeed();
    const next = items.filter((i) => i._id !== id);
    if (next.length === items.length) return false;
    this.saveLocalCollection(next);
    return true;
  }

  async count(filter: Record<string, unknown> = {}): Promise<number> {
    if (isMongoConnected()) {
      await this.ensureMongoSeed();
      return this.model.countDocuments(filter);
    }

    let items = this.ensureLocalSeed();
    for (const [k, v] of Object.entries(filter)) {
      if (v !== undefined) {
        items = items.filter((i) => i[k] === v);
      }
    }
    return items.length;
  }
}
