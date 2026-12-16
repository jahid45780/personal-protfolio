import crypto from "node:crypto";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import * as navbarService from "../navbar/navbar.service.js";
import { NavigationConfigModel } from "./navigation.model.js";

export interface MobileNavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  isExternal: boolean;
  enabled: boolean;
  order: number;
}

export interface NavigationConfigData {
  key: string;
  mobileBottom: {
    enabled: boolean;
    items: MobileNavItem[];
    maxItems: number;
    activeItemOverride: string;
    backgroundColor: string;
    lightBackgroundColor: string;
    transparency: number;
    blurIntensity: number;
    borderColor: string;
    borderGlow: boolean;
    activeColor: string;
    animation: "spring" | "slide" | "glow" | "none";
    iconSize: "sm" | "md" | "lg";
    showLabels: boolean;
    height: number;
    bottomSpacing: number;
    safeAreaEnabled: boolean;
  };
  breakpoints: {
    desktopMinWidth: number;
    mobileMaxWidth: number;
    tabletBehavior: "top-compact" | "top-full" | "bottom-nav";
    bottomNavVisibility: "mobile-only" | "mobile-and-tablet" | "hidden";
  };
}

export const DEFAULT_NAVIGATION_CONFIG: NavigationConfigData = {
  key: "primary",
  mobileBottom: {
    enabled: true,
    items: [
      { id: "mnav-home", label: "Home", href: "/", icon: "Home", isExternal: false, enabled: true, order: 1 },
      { id: "mnav-about", label: "About", href: "#about", icon: "User", isExternal: false, enabled: true, order: 2 },
      { id: "mnav-skills", label: "Skills", href: "/skills", icon: "Code2", isExternal: false, enabled: true, order: 3 },
      { id: "mnav-projects", label: "Projects", href: "/projects", icon: "FolderGit2", isExternal: false, enabled: true, order: 4 },
      { id: "mnav-contact", label: "Contact", href: "/contact", icon: "Mail", isExternal: false, enabled: true, order: 5 },
    ],
    maxItems: 5,
    activeItemOverride: "",
    backgroundColor: "#080c18",
    lightBackgroundColor: "#ffffff",
    transparency: 0.86,
    blurIntensity: 18,
    borderColor: "rgba(129, 140, 248, 0.34)",
    borderGlow: true,
    activeColor: "#818cf8",
    animation: "spring",
    iconSize: "md",
    showLabels: true,
    height: 62,
    bottomSpacing: 12,
    safeAreaEnabled: true,
  },
  breakpoints: {
    desktopMinWidth: 1024,
    mobileMaxWidth: 767,
    tabletBehavior: "top-compact",
    bottomNavVisibility: "mobile-only",
  },
};

export const navigationRepo = new Repository<Record<string, unknown>>(
  NavigationConfigModel,
  "navigationConfig",
  [DEFAULT_NAVIGATION_CONFIG as unknown as Record<string, unknown>]
);

function withDefaults(raw: Partial<NavigationConfigData>): NavigationConfigData {
  const mb = raw.mobileBottom || ({} as NavigationConfigData["mobileBottom"]);
  const bp = raw.breakpoints || ({} as NavigationConfigData["breakpoints"]);
  return {
    key: "primary",
    mobileBottom: {
      ...DEFAULT_NAVIGATION_CONFIG.mobileBottom,
      ...mb,
      items:
        Array.isArray(mb.items) && mb.items.length > 0
          ? mb.items
          : DEFAULT_NAVIGATION_CONFIG.mobileBottom.items,
    },
    breakpoints: {
      ...DEFAULT_NAVIGATION_CONFIG.breakpoints,
      ...bp,
    },
  };
}

async function getOrCreateDoc(): Promise<NavigationConfigData> {
  const existing = await navigationRepo.findOne({ key: "primary" });
  if (existing) {
    return withDefaults(existing as unknown as Partial<NavigationConfigData>);
  }
  const created = await navigationRepo.upsertOne(
    { key: "primary" },
    DEFAULT_NAVIGATION_CONFIG as unknown as Record<string, unknown>
  );
  return withDefaults(created as unknown as Partial<NavigationConfigData>);
}

export async function getPublicNavigation() {
  const [navDoc, desktop] = await Promise.all([
    getOrCreateDoc(),
    navbarService.getPublicNavbar(),
  ]);

  const maxItems = navDoc.mobileBottom.maxItems || 5;
  const activeItems = [...(navDoc.mobileBottom.items || [])]
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, maxItems);

  return {
    desktop,
    mobileBottom: {
      ...navDoc.mobileBottom,
      items: activeItems,
    },
    breakpoints: navDoc.breakpoints,
  };
}

export async function getAdminNavigation() {
  const [navDoc, desktop] = await Promise.all([
    getOrCreateDoc(),
    navbarService.getAdminNavbar(),
  ]);
  const sortedItems = [...(navDoc.mobileBottom.items || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  return {
    desktop,
    mobileBottom: {
      ...navDoc.mobileBottom,
      items: sortedItems,
    },
    breakpoints: navDoc.breakpoints,
  };
}

export async function updateNavigationSettings(
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const current = await getOrCreateDoc();

  if (payload.desktop && typeof payload.desktop === "object") {
    await navbarService.updateNavbarSettings(
      payload.desktop as Record<string, unknown>,
      actorEmail
    );
  }

  const nextMobileBottom = payload.mobileBottom
    ? {
        ...current.mobileBottom,
        ...(payload.mobileBottom as Record<string, unknown>),
        items: current.mobileBottom.items,
      }
    : current.mobileBottom;

  const nextBreakpoints = payload.breakpoints
    ? {
        ...current.breakpoints,
        ...(payload.breakpoints as Record<string, unknown>),
      }
    : current.breakpoints;

  // Keep mobileMaxWidth strictly below desktopMinWidth
  if (nextBreakpoints.mobileMaxWidth >= nextBreakpoints.desktopMinWidth) {
    nextBreakpoints.mobileMaxWidth = Math.max(480, nextBreakpoints.desktopMinWidth - 1);
  }

  await navigationRepo.upsertOne(
    { key: "primary" },
    {
      key: "primary",
      mobileBottom: nextMobileBottom,
      breakpoints: nextBreakpoints,
    } as unknown as Record<string, unknown>
  );

  await recordActivity("Updated Navigation", "Navigation", actorEmail, "Updated desktop/mobile navigation");
  return getAdminNavigation();
}

export async function addMobileNavItem(
  payload: Omit<MobileNavItem, "id" | "order"> & { order?: number },
  actorEmail?: string
) {
  const current = await getOrCreateDoc();
  const items = [...current.mobileBottom.items];
  const nextOrder =
    payload.order !== undefined
      ? payload.order
      : items.reduce((max, i) => Math.max(max, i.order ?? 0), 0) + 1;

  const newItem: MobileNavItem = {
    id: `mnav-${crypto.randomBytes(4).toString("hex")}`,
    label: payload.label,
    href: payload.href,
    icon: payload.icon || "Compass",
    isExternal: Boolean(payload.isExternal),
    enabled: payload.enabled !== false,
    order: nextOrder,
  };

  items.push(newItem);
  items.sort((a, b) => a.order - b.order);

  await navigationRepo.upsertOne(
    { key: "primary" },
    {
      mobileBottom: {
        ...current.mobileBottom,
        items,
      },
    }
  );
  await recordActivity("Added Mobile Nav Item", "Navigation", actorEmail, newItem.label);
  return getAdminNavigation();
}

export async function updateMobileNavItem(
  id: string,
  payload: Partial<MobileNavItem>,
  actorEmail?: string
) {
  const current = await getOrCreateDoc();
  const items = [...current.mobileBottom.items];
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) {
    throw new ApiError(404, "Mobile navigation item not found");
  }

  items[idx] = {
    ...items[idx],
    ...payload,
    id: items[idx].id,
  };
  items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  await navigationRepo.upsertOne(
    { key: "primary" },
    {
      mobileBottom: {
        ...current.mobileBottom,
        items,
      },
    }
  );
  await recordActivity("Updated Mobile Nav Item", "Navigation", actorEmail, items[idx].label);
  return getAdminNavigation();
}

export async function deleteMobileNavItem(id: string, actorEmail?: string) {
  const current = await getOrCreateDoc();
  const target = current.mobileBottom.items.find((i) => i.id === id);
  if (!target) {
    throw new ApiError(404, "Mobile navigation item not found");
  }

  const nextItems = current.mobileBottom.items
    .filter((i) => i.id !== id)
    .map((item, idx) => ({ ...item, order: idx + 1 }));

  await navigationRepo.upsertOne(
    { key: "primary" },
    {
      mobileBottom: {
        ...current.mobileBottom,
        items: nextItems,
      },
    }
  );
  await recordActivity("Deleted Mobile Nav Item", "Navigation", actorEmail, target.label);
  return getAdminNavigation();
}

export async function reorderMobileNavItems(orderedIds: string[], actorEmail?: string) {
  const current = await getOrCreateDoc();
  const byId = new Map(current.mobileBottom.items.map((item) => [item.id, item]));
  const reordered: MobileNavItem[] = [];

  for (const id of orderedIds) {
    const found = byId.get(id);
    if (found) {
      reordered.push({ ...found, order: reordered.length + 1 });
      byId.delete(id);
    }
  }
  for (const remaining of byId.values()) {
    reordered.push({ ...remaining, order: reordered.length + 1 });
  }

  await navigationRepo.upsertOne(
    { key: "primary" },
    {
      mobileBottom: {
        ...current.mobileBottom,
        items: reordered,
      },
    }
  );
  await recordActivity("Reordered Mobile Nav", "Navigation", actorEmail, `${reordered.length} items`);
  return getAdminNavigation();
}
