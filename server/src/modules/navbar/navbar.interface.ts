export interface NavDropdownItem {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  enabled: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  isExternal: boolean;
  enabled: boolean;
  order: number;
  children?: NavDropdownItem[];
}

export interface NavbarLogoConfig {
  visible: boolean;
  text: string;
  secondaryText?: string;
  imageUrl: string;
  link: string;
  size: "sm" | "md" | "lg";
  position: "left" | "center";
  typography?: "outfit" | "display" | "editorial" | "mono";
  enable3D?: boolean;
  enableAnimation?: boolean;
}

export interface NavbarDesignConfig {
  backgroundColor: string;
  backgroundOpacity: number;
  blurIntensity: number;
  height: number;
  paddingX: number;
  borderStyle: "none" | "solid" | "hairline";
  borderColor: string;
  textColor: string;
  hoverColor: string;
  activeColor: string;
  fontSize: number;
  linkSpacing: number;
  borderRadius: number;
  shadow: "none" | "sm" | "md" | "lg";
  floating?: boolean;
}

export interface NavbarResponsiveConfig {
  mobileMenuEnabled: boolean;
  mobileMenuStyle: "drawer" | "dropdown";
  mobileLogoSize: "sm" | "md" | "lg";
  mobileLayout: "stacked" | "compact";
  mobileAnimation: "slide" | "fade" | "none";
  tabletLayout: "compact" | "full";
}

export interface NavbarBehaviorConfig {
  sticky: boolean;
  transparentAtTop: boolean;
  scrollBackground: boolean;
  activeHighlight: boolean;
  smoothScroll: boolean;
  scrollOffset: number;
  closeOnNavigate: boolean;
  animation: "fade" | "slide" | "none";
}

export interface NavbarThemeConfig {
  darkBackground: string;
  darkTextColor: string;
  darkBorderColor: string;
  darkAccentEffect: string;
  lightBackground: string;
  lightTextColor: string;
  lightBorderColor: string;
  lightAccentEffect: string;
}

export interface NavbarThreeDConfig {
  enabled: boolean;
  backgroundAnimation: boolean;
  particlesVisible: boolean;
  intensity: number;
  blurIntensity: number;
  opacity: number;
  speed: number;
  hoverEffects?: "tilt" | "glow" | "magnetic" | "none";
  activeIndicator?: "underline" | "pill3d" | "glow";
  floatingContainer?: boolean;
}

export interface NavbarConfigData {
  key: string;
  enabled?: boolean;
  logo: NavbarLogoConfig;
  links: NavLinkItem[];
  design: NavbarDesignConfig;
  responsive: NavbarResponsiveConfig;
  behavior: NavbarBehaviorConfig;
  theme: NavbarThemeConfig;
  threeD: NavbarThreeDConfig;
}
