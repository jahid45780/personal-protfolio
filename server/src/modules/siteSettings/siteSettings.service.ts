import crypto from "node:crypto";
import { SEED_SITE_SETTINGS } from "../../config/seedData.js";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { SiteSettingsModel } from "./siteSettings.model.js";

export const siteSettingsRepo = new Repository<Record<string, unknown>>(
  SiteSettingsModel,
  "siteSettings",
  SEED_SITE_SETTINGS
);

const DEFAULT_SETTINGS = SEED_SITE_SETTINGS[0] as Record<string, unknown>;

function mergeSettingsWithDefaults(raw: Record<string, unknown>): Record<string, unknown> {
  const def = DEFAULT_SETTINGS;
  const defSections = (def.sections as Record<string, Record<string, unknown>>) || {};
  const rawSections = (raw.sections as Record<string, Record<string, unknown>>) || {};

  const mergedSections: Record<string, unknown> = {};
  for (const key of Object.keys(defSections)) {
    mergedSections[key] = {
      ...defSections[key],
      ...(rawSections[key] || {}),
    };
  }

  return {
    ...def,
    ...raw,
    branding: {
      ...(def.branding as Record<string, unknown>),
      ...((raw.branding as Record<string, unknown>) || {}),
    },
    hero: {
      ...(def.hero as Record<string, unknown>),
      ...((raw.hero as Record<string, unknown>) || {}),
    },
    about: {
      ...(def.about as Record<string, unknown>),
      ...((raw.about as Record<string, unknown>) || {}),
    },
    strategyHighlights: {
      ...(def.strategyHighlights as Record<string, unknown>),
      ...((raw.strategyHighlights as Record<string, unknown>) || {}),
    },
    contact: {
      ...(def.contact as Record<string, unknown>),
      ...((raw.contact as Record<string, unknown>) || {}),
    },
    sections: mergedSections,
    footer: {
      ...(def.footer as Record<string, unknown>),
      ...((raw.footer as Record<string, unknown>) || {}),
    },
    company: {
      ...(def.company as Record<string, unknown>),
      ...((raw.company as Record<string, unknown>) || {}),
    },
    spacing: {
      ...(def.spacing as Record<string, unknown>),
      ...((raw.spacing as Record<string, unknown>) || {}),
    },
  };
}

function mergePartialSettings(
  base: Record<string, unknown>,
  patch: Record<string, unknown>
): Record<string, unknown> {
  const { snapshotLabel: _ignored, ...rest } = patch;
  const baseSections = (base.sections as Record<string, Record<string, unknown>>) || {};
  const patchSections = (rest.sections as Record<string, Record<string, unknown>>) || {};

  const nextSections: Record<string, unknown> = { ...baseSections };
  for (const key of Object.keys(patchSections)) {
    nextSections[key] = {
      ...(baseSections[key] || {}),
      ...(patchSections[key] || {}),
    };
  }

  return {
    ...base,
    ...rest,
    branding: rest.branding
      ? { ...((base.branding as Record<string, unknown>) || {}), ...(rest.branding as Record<string, unknown>) }
      : base.branding,
    hero: rest.hero
      ? { ...((base.hero as Record<string, unknown>) || {}), ...(rest.hero as Record<string, unknown>) }
      : base.hero,
    about: rest.about
      ? { ...((base.about as Record<string, unknown>) || {}), ...(rest.about as Record<string, unknown>) }
      : base.about,
    strategyHighlights: rest.strategyHighlights
      ? {
          ...((base.strategyHighlights as Record<string, unknown>) || {}),
          ...(rest.strategyHighlights as Record<string, unknown>),
        }
      : base.strategyHighlights,
    contact: rest.contact
      ? { ...((base.contact as Record<string, unknown>) || {}), ...(rest.contact as Record<string, unknown>) }
      : base.contact,
    sections: rest.sections ? nextSections : base.sections,
    footer: rest.footer
      ? { ...((base.footer as Record<string, unknown>) || {}), ...(rest.footer as Record<string, unknown>) }
      : base.footer,
    company: rest.company
      ? { ...((base.company as Record<string, unknown>) || {}), ...(rest.company as Record<string, unknown>) }
      : base.company,
    spacing: rest.spacing
      ? { ...((base.spacing as Record<string, unknown>) || {}), ...(rest.spacing as Record<string, unknown>) }
      : base.spacing,
    key: "global",
  };
}

function stripPrivateCmsFields(doc: Record<string, unknown>): Record<string, unknown> {
  const { draft: _d, snapshots: _s, ...publicData } = doc;
  return mergeSettingsWithDefaults(publicData);
}

async function getRawSiteSettings(): Promise<Record<string, unknown>> {
  const existing = await siteSettingsRepo.findOne({ key: "global" });
  if (existing) {
    return existing;
  }
  return siteSettingsRepo.upsertOne({ key: "global" }, DEFAULT_SETTINGS);
}

export async function getSiteSettings(previewDraft = false) {
  const raw = await getRawSiteSettings();
  const published = stripPrivateCmsFields(raw);
  if (previewDraft && raw.draft && typeof raw.draft === "object") {
    return mergePartialSettings(published, raw.draft as Record<string, unknown>);
  }
  return published;
}

export async function getAdminSiteSettings() {
  const raw = await getRawSiteSettings();
  const published = stripPrivateCmsFields(raw);
  const draft =
    raw.draft && typeof raw.draft === "object"
      ? mergePartialSettings(published, raw.draft as Record<string, unknown>)
      : null;
  const snapshots = Array.isArray(raw.snapshots) ? raw.snapshots : [];
  return {
    published,
    hasDraft: Boolean(raw.draft),
    draft,
    snapshots,
  };
}

function buildSnapshot(
  currentPublished: Record<string, unknown>,
  label: string,
  actorEmail?: string
) {
  const { _id, createdAt, updatedAt, draft, snapshots, ...cleanData } = currentPublished;
  return {
    id: `snap-${crypto.randomBytes(4).toString("hex")}`,
    label,
    savedAt: new Date().toISOString(),
    savedBy: actorEmail || "admin",
    data: cleanData,
  };
}

export async function saveSiteSettingsDraft(
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const raw = await getRawSiteSettings();
  const currentDraft =
    raw.draft && typeof raw.draft === "object" ? (raw.draft as Record<string, unknown>) : {};
  const nextDraft = mergePartialSettings(
    mergeSettingsWithDefaults(currentDraft),
    payload
  );
  // Store only clean CMS fields inside draft
  const { _id, createdAt, updatedAt, draft: _d, snapshots: _s, ...cleanDraft } = nextDraft;

  await siteSettingsRepo.upsertOne({ key: "global" }, { draft: cleanDraft });
  await recordActivity("Saved CMS Draft", "Site Settings", actorEmail, "Saved draft preview");
  return getAdminSiteSettings();
}

export async function discardSiteSettingsDraft(actorEmail?: string) {
  await getRawSiteSettings();
  await siteSettingsRepo.upsertOne({ key: "global" }, { draft: null });
  await recordActivity("Discarded CMS Draft", "Site Settings", actorEmail, "Cleared draft");
  return getAdminSiteSettings();
}

export async function publishSiteSettings(
  payload: Record<string, unknown> | undefined,
  actorEmail?: string
) {
  const raw = await getRawSiteSettings();
  const currentPublished = stripPrivateCmsFields(raw);
  const existingSnapshots = Array.isArray(raw.snapshots) ? raw.snapshots : [];

  const label =
    typeof payload?.snapshotLabel === "string" && payload.snapshotLabel.trim()
      ? payload.snapshotLabel.trim()
      : "Before publish";

  const snapshot = buildSnapshot(currentPublished, label, actorEmail);
  const nextSnapshots = [snapshot, ...existingSnapshots].slice(0, 10);

  let merged = currentPublished;
  if (raw.draft && typeof raw.draft === "object") {
    merged = mergePartialSettings(merged, raw.draft as Record<string, unknown>);
  }
  if (payload && Object.keys(payload).length > 0) {
    merged = mergePartialSettings(merged, payload);
  }

  const updated = await siteSettingsRepo.upsertOne(
    { key: "global" },
    {
      ...merged,
      draft: null,
      snapshots: nextSnapshots,
      key: "global",
    }
  );
  await recordActivity("Published CMS Changes", "Site Settings", actorEmail, "Published live CMS content");
  return {
    published: stripPrivateCmsFields(updated),
    hasDraft: false,
    draft: null,
    snapshots: nextSnapshots,
  };
}

export async function restoreSiteSettingsSnapshot(snapshotId: string, actorEmail?: string) {
  const raw = await getRawSiteSettings();
  const existingSnapshots = Array.isArray(raw.snapshots)
    ? (raw.snapshots as Array<{ id: string; label?: string; data?: Record<string, unknown> }>)
    : [];
  const target = existingSnapshots.find((s) => s.id === snapshotId);
  if (!target || !target.data) {
    throw new ApiError(404, "Snapshot not found");
  }

  const currentPublished = stripPrivateCmsFields(raw);
  const backupSnapshot = buildSnapshot(currentPublished, "Before restore", actorEmail);
  const nextSnapshots = [backupSnapshot, ...existingSnapshots].slice(0, 10);

  const restored = mergeSettingsWithDefaults(target.data);
  const updated = await siteSettingsRepo.upsertOne(
    { key: "global" },
    {
      ...restored,
      draft: null,
      snapshots: nextSnapshots,
      key: "global",
    }
  );

  await recordActivity(
    "Restored CMS Snapshot",
    "Site Settings",
    actorEmail,
    target.label || snapshotId
  );

  return {
    published: stripPrivateCmsFields(updated),
    hasDraft: false,
    draft: null,
    snapshots: nextSnapshots,
  };
}

export async function updateSiteSettings(payload: Record<string, unknown>, actorEmail?: string) {
  const raw = await getRawSiteSettings();
  const current = stripPrivateCmsFields(raw);
  const existingSnapshots = Array.isArray(raw.snapshots) ? raw.snapshots : [];

  const label =
    typeof payload.snapshotLabel === "string" && payload.snapshotLabel.trim()
      ? payload.snapshotLabel.trim()
      : "Auto-backup before save";
  const snapshot = buildSnapshot(current, label, actorEmail);
  const nextSnapshots = [snapshot, ...existingSnapshots].slice(0, 10);

  const next = mergePartialSettings(current, payload);
  const updated = await siteSettingsRepo.upsertOne(
    { key: "global" },
    {
      ...next,
      snapshots: nextSnapshots,
      key: "global",
    }
  );
  await recordActivity("Updated Site Settings", "Site Settings", actorEmail, "Updated site/hero/about/strategy/footer CMS");
  return stripPrivateCmsFields(updated);
}
