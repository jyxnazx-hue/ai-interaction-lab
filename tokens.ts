export type HAIState =
  | "idle"
  | "selecting"
  | "listening"
  | "generating"
  | "output"
  | "dismissed"
  | "error";

export type HAISurface = "light" | "dark";
export type HAITier = "fill" | "stroke" | "deep";

export const tokens = {
  color: {
    hai: {
      orange: {
        fill: "#FAE8DF",
        stroke: "#F2A878",
        deep: "#C9612C",
      },
      blue: {
        fill: "#C9E0FF",
        stroke: "#7FB2FF",
        deep: "#2F5FC4",
      },
      error: {
        stroke: "#BA7517",
      },
    },
    surface: {
      light: {
        surface1: "#FFFFFF",
        surface2: "#F8F8F8",
        dock: "rgba(255, 255, 255, 0.72)",
        borderHairline: "rgba(0, 0, 0, 0.06)",
        textPrimary: "#1A1A1A",
        textMuted: "rgba(26, 26, 26, 0.56)",
        selectionStrokeStart: "#7FB2FF",
        selectionStrokeEnd: "#F2A878",
        selectionFill: "rgba(127, 178, 255, 0.10)",
        selectionTextBg: "rgba(201, 224, 255, 0.85)",
        selectionTextFg: "#1A1A1A",
      },
      dark: {
        surface1: "#14161D",
        surface2: "#1D202A",
        dock: "rgba(20, 22, 29, 0.72)",
        borderHairline: "rgba(255, 255, 255, 0.10)",
        textPrimary: "#FFFFFF",
        textMuted: "rgba(255, 255, 255, 0.60)",
        selectionStrokeStart: "#9CC4FF",
        selectionStrokeEnd: "#FFB98C",
        selectionFill: "rgba(156, 196, 255, 0.14)",
        selectionTextBg: "rgba(127, 178, 255, 0.35)",
        selectionTextFg: "#FFFFFF",
      },
    },
  },
  radius: {
    chip: 8,
    card: 14,
    panel: 20,
    dock: 20,
    pill: 9999,
  },
  space: {
    1: 8,
    2: 16,
    3: 24,
    4: 32,
    5: 40,
    6: 48,
  },
  motion: {
    snap: { type: "spring" as const, stiffness: 190, damping: 20 },
    reveal: { type: "spring" as const, stiffness: 170, damping: 20 },
    reorder: { type: "spring" as const, stiffness: 180, damping: 20 },
    fade: { duration: 0.25, ease: "easeOut" as const },
    generatingMinMs: 400,
    ceilingMs: 700,
    selectionDrawMs: 250,
    deselectFadeMs: 150,
    outputFadeMs: 600,
    dismissedMs: 200,
    silenceCommitMs: 1200,
    captionHoldMs: 1200,
  },
} as const;

export const colors = {
  orange: tokens.color.hai.orange,
  blue: tokens.color.hai.blue,
  error: tokens.color.hai.error,
  surface: tokens.color.surface,
} as const;

export const radius = {
  chip: `${tokens.radius.chip}px`,
  card: `${tokens.radius.card}px`,
  panel: `${tokens.radius.panel}px`,
  dock: `${tokens.radius.dock}px`,
  pill: `${tokens.radius.pill}px`,
  raw: tokens.radius,
} as const;

export const space = {
  1: `${tokens.space[1]}px`,
  2: `${tokens.space[2]}px`,
  3: `${tokens.space[3]}px`,
  4: `${tokens.space[4]}px`,
  5: `${tokens.space[5]}px`,
  6: `${tokens.space[6]}px`,
  raw: tokens.space,
} as const;

export const motion = tokens.motion;

export const layers = {
  content: 0,
  selection: 1,
  panel: 2,
  dock: 3,
  cursor: 4,
} as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function haiGradient(
  progress: number,
  tier: HAITier,
  surface: HAISurface = "light"
): string {
  const t = Math.max(0, Math.min(1, progress));

  const startHex =
    tier === "stroke" && surface === "dark"
      ? colors.surface.dark.selectionStrokeStart
      : colors.blue[tier];

  const endHex =
    tier === "stroke" && surface === "dark"
      ? colors.surface.dark.selectionStrokeEnd
      : colors.orange[tier];

  const [r1, g1, b1] = hexToRgb(startHex);
  const [r2, g2, b2] = hexToRgb(endHex);

  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t
  );
}