import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Home,
  Layers,
  Mail,
  MessageSquare,
  Sparkles,
  Target,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface NavIconOption {
  value: string;
  label: string;
  Icon: LucideIcon;
}

export const NAV_ICON_OPTIONS: NavIconOption[] = [
  { value: "Home", label: "Home", Icon: Home },
  { value: "User", label: "About / Profile", Icon: User },
  { value: "Code2", label: "Skills / Code", Icon: Code2 },
  { value: "FolderGit2", label: "Projects", Icon: FolderGit2 },
  { value: "Briefcase", label: "Experience / Work", Icon: Briefcase },
  { value: "GraduationCap", label: "Education", Icon: GraduationCap },
  { value: "FileText", label: "Blog / Articles", Icon: FileText },
  { value: "Mail", label: "Contact / Mail", Icon: Mail },
  { value: "Wrench", label: "Services", Icon: Wrench },
  { value: "Layers", label: "Architecture", Icon: Layers },
  { value: "Compass", label: "Strategy", Icon: Compass },
  { value: "Target", label: "Growth", Icon: Target },
  { value: "Sparkles", label: "Featured", Icon: Sparkles },
  { value: "MessageSquare", label: "Testimonials", Icon: MessageSquare },
  { value: "Award", label: "Achievements", Icon: Award },
  { value: "BookOpen", label: "Case Studies", Icon: BookOpen },
  { value: "Globe", label: "External / Web", Icon: Globe },
];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  NAV_ICON_OPTIONS.map((opt) => [opt.value.toLowerCase(), opt.Icon])
);

export function resolveNavIcon(iconName?: string, fallbackHref?: string): LucideIcon {
  if (iconName) {
    const found = ICON_MAP[iconName.trim().toLowerCase()];
    if (found) return found;
  }

  const href = (fallbackHref || "").toLowerCase();
  if (href === "/" || href.includes("#home")) return Home;
  if (href.includes("about")) return User;
  if (href.includes("skill")) return Code2;
  if (href.includes("project")) return FolderGit2;
  if (href.includes("experience")) return Briefcase;
  if (href.includes("education")) return GraduationCap;
  if (href.includes("blog")) return FileText;
  if (href.includes("contact")) return Mail;
  if (href.includes("service")) return Wrench;
  return Compass;
}
