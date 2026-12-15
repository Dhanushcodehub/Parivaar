/**
 * Parivaar design tokens.
 * Source: "Parivaar UI UX Design" (foundations and flows).
 */
export const colors = {
  brand: {
    50: "#ffe9dc",
    100: "#ffd3bd",
    500: "#ff6a33", // Orange
    600: "#e2531d",
    700: "#b23806",
  },
  success: "#5f8f12",
  warning: "#b47400",
  danger: "#b23806",
  neutral: {
    0: "#ffffff",
    50: "#f5f2ea", // page cream
    100: "#eeeae0",
    200: "#e4dfd2",
    300: "#cfc9ba",
    500: "#5a5750", // muted text
    700: "#2b2a26",
    900: "#141414", // Ink
  },
  /** Named swatches from the design system. */
  palette: {
    ink: "#141414",
    orange: "#ff6a33",
    lavender: "#b7a5ff",
    lime: "#cdeb6c",
    sky: "#accbff",
    sun: "#ffc45c",
    cream: "#f5f2ea",
    canvas: "#dedad0",
    white: "#ffffff",
    muted: "#5a5750",
  },
} as const;

/** Complaint status colours, exactly as in the design. */
export const statusColors = {
  submitted: "#accbff",
  underReview: "#b7a5ff",
  assigned: "#ffc45c",
  inProgress: "#ff6a33",
  onHold: "#eeeae0",
  resolved: "#cdeb6c",
  closed: "#e4dfd2",
  reopened: "#ffb3a0",
} as const;

export const fonts = {
  heading: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif",
  body: "'Plus Jakarta Sans', system-ui, sans-serif",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  phone: 44,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 19,
  xl: 21,
  xxl: 30,
  display: 44,
  hero: 64,
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

/** CSS custom properties for the web apps. */
export const cssVariables: Record<string, string> = {
  "--pv-ink": colors.palette.ink,
  "--pv-orange": colors.palette.orange,
  "--pv-lavender": colors.palette.lavender,
  "--pv-lime": colors.palette.lime,
  "--pv-sky": colors.palette.sky,
  "--pv-sun": colors.palette.sun,
  "--pv-cream": colors.palette.cream,
  "--pv-canvas": colors.palette.canvas,
  "--pv-muted": colors.palette.muted,
  "--pv-bg": colors.neutral[50],
  "--pv-surface": colors.neutral[0],
  "--pv-border": colors.neutral[100],
  "--pv-text": colors.neutral[900],
  "--pv-success": colors.success,
  "--pv-warning": colors.warning,
  "--pv-danger": colors.danger,
  "--pv-radius-sm": `${radii.sm}px`,
  "--pv-radius-md": `${radii.md}px`,
  "--pv-radius-lg": `${radii.lg}px`,
  "--pv-font-heading": fonts.heading,
  "--pv-font-body": fonts.body,
};
