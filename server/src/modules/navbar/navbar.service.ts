import crypto from "node:crypto";
import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { NavbarConfigData, NavLinkItem } from "./navbar.interface.js";
import { NavbarConfigModel } from "./navbar.model.js";

export const DEFAULT_NAVBAR_CONFIG: NavbarConfigData = {
  key: "primary",
  enabled: true,
  logo: {
    visible: true,
    text: "JAHID",
    secondaryText: "HOSSAIN",
    imageUrl: "",
    link: "/",
    size: "md",
    position: "left",
    typography: "outfit",
    enable3D: true,
    enableAnimation: true,
  },
  links: [
    { id: "nav-home", label: "Home", href: "/", icon: "Home", isExternal: false, enabled: true, order: 1, children: [] },
    { id: "nav-skills", label: "Skills", href: "/skills", icon: "Code2", isExternal: false, enabled: true, order: 2, children: [] },
    { id: "nav-experience", label: "Experience", href: "/experience", icon: "Briefcase", isExternal: false, enabled: true, order: 3, children: [] },
    { id: "nav-education", label: "Education", href: "/education", icon: "GraduationCap", isExternal: false, enabled: true, order: 4, children: [] },
    { id: "nav-projects", label: "Projects", href: "/projects", icon: "FolderGit2", isExternal: false, enabled: true, order: 5, children: [] },
    { id: "nav-blog", label: "Blog", href: "/blog", icon: "FileText", isExternal: false, enabled: true, order: 6, children: [] },
    { id: "nav-contact", label: "Contact", href: "/contact", icon: "Mail", isExternal: false, enabled: true, order: 7, children: [] },
  ],
  design: {
    backgroundColor: "#070912",
    backgroundOpacity: 0.74,
    blurIntensity: 16,
    height: 68,
    paddingX: 24,
    borderStyle: "hairline",
    borderColor: "rgba(148, 163, 184, 0.18)",
    textColor: "#cbd5e1",
    hoverColor: "#818cf8",
    activeColor: "#6366f1",
    fontSize: 14,
    linkSpacing: 24,
    borderRadius: 18,
    shadow: "md",
    floating: true,
  },
  responsive: {
    mobileMenuEnabled: true,
    mobileMenuStyle: "dropdown",
    mobileLogoSize: "sm",
    mobileLayout: "stacked",
    mobileAnimation: "slide",
    tabletLayout: "compact",
  },
  behavior: {
    sticky: true,
    transparentAtTop: true,
    scrollBackground: true,
    activeHighlight: true,
    smoothScroll: true,
    scrollOffset: 84,
    closeOnNavigate: true,
    animation: "slide",
  },
  theme: {
    darkBackground: "#070912",
    darkTextColor: "#e2e8f0",
    darkBorderColor: "rgba(148, 163, 184, 0.18)",
    darkAccentEffect: "#818cf8",
    lightBackground: "#ffffff",
    lightTextColor: "#0f172a",
    lightBorderColor: "rgba(15, 23, 42, 0.1)",
    lightAccentEffect: "#4f46e5",
  },
  threeD: {
    enabled: true,
    backgroundAnimation: true,
    particlesVisible: true,
    intensity: 1,
    blurIntensity: 14,
    opacity: 0.72,
    speed: 1,
    hoverEffects: "tilt",
    activeIndicator: "underline",
    floatingContainer: true,
  },
};

export const navbarRepo = new Repository<Record<string, unknown>>(
  NavbarConfigModel,
  "navbar",
  [DEFAULT_NAVBAR_CONFIG as unknown as Record<string, unknown>]
);

function withDefaults(raw: NavbarConfigData & { _id?: string; updatedAt?: string }) {
  return {
    ...raw,
    enabled: raw.enabled ?? true,
    logo: { ...DEFAULT_NAVBAR_CONFIG.logo, ...(raw.logo || {}) },
    design: { ...DEFAULT_NAVBAR_CONFIG.design, ...(raw.design || {}) },
    responsive: { ...DEFAULT_NAVBAR_CONFIG.responsive, ...(raw.responsive || {}) },
    behavior: { ...DEFAULT_NAVBAR_CONFIG.behavior, ...(raw.behavior || {}) },
    theme: { ...DEFAULT_NAVBAR_CONFIG.theme, ...(raw.theme || {}) },
    threeD: { ...DEFAULT_NAVBAR_CONFIG.threeD, ...(raw.threeD || {}) },
  };
}

async function getOrCreateNavbarDoc(): Promise<NavbarConfigData & { _id?: string; updatedAt?: string }> {
  const existing = await navbarRepo.findOne({ key: "primary" });
  if (existing) {
    return withDefaults(existing as unknown as NavbarConfigData & { _id?: string; updatedAt?: string });
  }
  const created = await navbarRepo.upsertOne(
    { key: "primary" },
    DEFAULT_NAVBAR_CONFIG as unknown as Record<string, unknown>
  );
  return withDefaults(created as unknown as NavbarConfigData & { _id?: string; updatedAt?: string });
}

export async function getPublicNavbar() {
  const doc = await getOrCreateNavbarDoc();
  const sortedLinks = [...(doc.links || [])]
    .filter((link) => link.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((link) => ({
      ...link,
      children: (link.children || []).filter((child) => child.enabled !== false),
    }));

  return {
    ...doc,
    links: sortedLinks,
  };
}

export async function getAdminNavbar() {
  const doc = await getOrCreateNavbarDoc();
  const sortedLinks = [...(doc.links || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  return {
    ...doc,
    links: sortedLinks,
  };
}

export async function updateNavbarSettings(
  payload: Record<string, unknown>,
  actorEmail?: string
) {
  const current = await getOrCreateNavbarDoc();
  const next: NavbarConfigData = {
    key: "primary",
    enabled:
      payload.enabled !== undefined ? Boolean(payload.enabled) : current.enabled ?? true,
    logo: payload.logo
      ? { ...current.logo, ...(payload.logo as Record<string, unknown>) }
      : current.logo,
    links: current.links || DEFAULT_NAVBAR_CONFIG.links,
    design: payload.design
      ? { ...current.design, ...(payload.design as Record<string, unknown>) }
      : current.design,
    responsive: payload.responsive
      ? { ...current.responsive, ...(payload.responsive as Record<string, unknown>) }
      : current.responsive,
    behavior: payload.behavior
      ? { ...current.behavior, ...(payload.behavior as Record<string, unknown>) }
      : current.behavior,
    theme: payload.theme
      ? { ...current.theme, ...(payload.theme as Record<string, unknown>) }
      : current.theme,
    threeD: payload.threeD
      ? { ...current.threeD, ...(payload.threeD as Record<string, unknown>) }
      : current.threeD,
  };

  const updated = await navbarRepo.upsertOne(
    { key: "primary" },
    next as unknown as Record<string, unknown>
  );
  await recordActivity("Updated Navbar", "Navbar", actorEmail, "Updated dynamic navbar settings");
  return updated;
}

export async function addNavLink(
  payload: Omit<NavLinkItem, "id" | "order"> & { order?: number },
  actorEmail?: string
) {
  const current = await getOrCreateNavbarDoc();
  const links = [...(current.links || [])];
  const nextOrder =
    payload.order !== undefined
      ? payload.order
      : links.reduce((max, l) => Math.max(max, l.order ?? 0), 0) + 1;

  const newLink: NavLinkItem = {
    id: `nav-${crypto.randomBytes(4).toString("hex")}`,
    label: payload.label,
    href: payload.href,
    icon: payload.icon || "Compass",
    isExternal: Boolean(payload.isExternal),
    enabled: payload.enabled !== false,
    order: nextOrder,
    children: (payload.children || []).map((child) => ({
      ...child,
      id: child.id || `sub-${crypto.randomBytes(3).toString("hex")}`,
    })),
  };

  links.push(newLink);
  links.sort((a, b) => a.order - b.order);

  const updated = await navbarRepo.upsertOne({ key: "primary" }, { links });
  await recordActivity("Added Nav Link", "Navbar", actorEmail, newLink.label);
  return { link: newLink, navbar: updated };
}

export async function updateNavLink(
  id: string,
  payload: Partial<NavLinkItem>,
  actorEmail?: string
) {
  const current = await getOrCreateNavbarDoc();
  const links = [...(current.links || [])];
  const idx = links.findIndex((l) => l.id === id);
  if (idx === -1) {
    throw new ApiError(404, "Navigation link not found");
  }

  const mergedChildren = payload.children
    ? payload.children.map((child) => ({
        ...child,
        id: child.id || `sub-${crypto.randomBytes(3).toString("hex")}`,
      }))
    : links[idx].children;

  links[idx] = {
    ...links[idx],
    ...payload,
    id: links[idx].id,
    children: mergedChildren,
  };
  links.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const updated = await navbarRepo.upsertOne({ key: "primary" }, { links });
  await recordActivity("Updated Nav Link", "Navbar", actorEmail, links[idx].label);
  return { link: links[idx], navbar: updated };
}

export async function deleteNavLink(id: string, actorEmail?: string) {
  const current = await getOrCreateNavbarDoc();
  const links = [...(current.links || [])];
  const target = links.find((l) => l.id === id);
  if (!target) {
    throw new ApiError(404, "Navigation link not found");
  }

  const nextLinks = links
    .filter((l) => l.id !== id)
    .map((l, idx) => ({ ...l, order: idx + 1 }));

  const updated = await navbarRepo.upsertOne({ key: "primary" }, { links: nextLinks });
  await recordActivity("Deleted Nav Link", "Navbar", actorEmail, target.label);
  return updated;
}

export async function reorderNavLinks(orderedIds: string[], actorEmail?: string) {
  const current = await getOrCreateNavbarDoc();
  const existing = [...(current.links || [])];
  const byId = new Map(existing.map((l) => [l.id, l]));

  const reordered: NavLinkItem[] = [];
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

  const updated = await navbarRepo.upsertOne({ key: "primary" }, { links: reordered });
  await recordActivity("Reordered Nav Links", "Navbar", actorEmail, `${reordered.length} links`);
  return updated;
}
