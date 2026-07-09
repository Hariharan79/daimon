export const BLUE_E = "#1C758A";
export const BLUE_D = "#29ABCA";
export const BLUE_C = "#58C4DD";
export const BLUE_B = "#9CDCEB";
export const BLUE_A = "#C7E9F1";

export const TEAL_E = "#49A88F";
export const TEAL_D = "#55C1A7";
export const TEAL_C = "#5CD0B3";
export const TEAL_B = "#76DDC0";
export const TEAL_A = "#ACEAD7";

export const GREEN_E = "#699C52";
export const GREEN_D = "#77B05D";
export const GREEN_C = "#83C167";
export const GREEN_B = "#A6CF8C";
export const GREEN_A = "#C9E2AE";

export const YELLOW_E = "#E8C11C";
export const YELLOW_D = "#F4D345";
export const YELLOW_C = "#FFFF00";
export const YELLOW_B = "#FFEA94";
export const YELLOW_A = "#FFF1B6";

export const GOLD_E = "#C78D46";
export const GOLD_D = "#E1A158";
export const GOLD_C = "#F0AC5F";
export const GOLD_B = "#F9B775";
export const GOLD_A = "#F7C797";

export const RED_E = "#CF5044";
export const RED_D = "#E65A4C";
export const RED_C = "#FC6255";
export const RED_B = "#FF8080";
export const RED_A = "#F7A1A3";

export const MAROON_E = "#94424F";
export const MAROON_D = "#A24D61";
export const MAROON_C = "#C55F73";
export const MAROON_B = "#EC92AB";
export const MAROON_A = "#ECABC1";

export const PURPLE_E = "#644172";
export const PURPLE_D = "#715582";
export const PURPLE_C = "#9A72AC";
export const PURPLE_B = "#B189C6";
export const PURPLE_A = "#CAA3E8";

export const GREY_E = "#222222";
export const GREY_D = "#444444";
export const GREY_C = "#888888";
export const GREY_B = "#BBBBBB";
export const GREY_A = "#DDDDDD";

export const WHITE = "#FFFFFF";
export const BLACK = "#000000";
export const PINK = "#D147BD";
export const LIGHT_PINK = "#DC75CD";
export const ORANGE = "#FF862F";
export const GREY_BROWN = "#736357";
export const DARK_BROWN = "#8B4513";
export const LIGHT_BROWN = "#CD853F";
export const GREEN_SCREEN = "#00FF00";
export const PURE_RED = "#FF0000";
export const PURE_GREEN = "#00FF00";
export const PURE_BLUE = "#0000FF";

export const BLUE = BLUE_C;
export const TEAL = TEAL_C;
export const GREEN = GREEN_C;
export const YELLOW = YELLOW_C;
export const GOLD = GOLD_C;
export const RED = RED_C;
export const MAROON = MAROON_C;
export const PURPLE = PURPLE_C;
export const GREY = GREY_C;

export const COLORMAP_3B1B = [BLUE_E, GREEN, YELLOW, RED] as const;

export type AccentName = "blue" | "teal" | "yellow" | "green";
export type ThemeName = "3b1b-dark" | "midnight" | "light" | "high-contrast";

export const ACCENTS: Record<AccentName, string> = {
  blue: BLUE,
  teal: TEAL,
  yellow: YELLOW,
  green: GREEN,
};

export type ThemeVars = Record<`--${string}`, string>;

export const THEMES: Record<ThemeName, ThemeVars> = {
  "3b1b-dark": {
    "--bg-page": "#232323",
    "--bg-scene": "#333333",
    "--bg-panel": "#2b2b2b",
    "--text": WHITE,
    "--text-dim": GREY_B,
    "--accent": BLUE,
    "--accent-weak": BLUE_E,
    "--stroke": GREY_A,
    "--stroke-dim": GREY_D,
    "--border": GREY_D,
    "--focus": YELLOW,
    "--warning": RED,
    "--success": GREEN,
    "--why-bg": "rgba(255, 255, 0, 0.08)",
  },
  midnight: {
    "--bg-page": "#101113",
    "--bg-scene": "#333333",
    "--bg-panel": "#202328",
    "--text": WHITE,
    "--text-dim": GREY_B,
    "--accent": BLUE,
    "--accent-weak": BLUE_E,
    "--stroke": GREY_A,
    "--stroke-dim": GREY_D,
    "--border": GREY_D,
    "--focus": YELLOW,
    "--warning": RED,
    "--success": GREEN,
    "--why-bg": "rgba(255, 255, 0, 0.09)",
  },
  light: {
    "--bg-page": "#F7F7F4",
    "--bg-scene": "#333333",
    "--bg-panel": "#EFEFEA",
    "--text": "#171717",
    "--text-dim": "#555555",
    "--accent": BLUE_E,
    "--accent-weak": BLUE_B,
    "--stroke": GREY_D,
    "--stroke-dim": GREY_B,
    "--border": GREY_B,
    "--focus": GOLD,
    "--warning": RED_E,
    "--success": GREEN_E,
    "--why-bg": "rgba(232, 193, 28, 0.16)",
  },
  "high-contrast": {
    "--bg-page": BLACK,
    "--bg-scene": "#333333",
    "--bg-panel": "#111111",
    "--text": WHITE,
    "--text-dim": GREY_A,
    "--accent": YELLOW,
    "--accent-weak": YELLOW_E,
    "--stroke": WHITE,
    "--stroke-dim": GREY_B,
    "--border": WHITE,
    "--focus": YELLOW,
    "--warning": RED_A,
    "--success": GREEN_A,
    "--why-bg": "rgba(255, 255, 0, 0.18)",
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export function colormap(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (COLORMAP_3B1B.length - 1);
  const index = Math.min(Math.floor(scaled), COLORMAP_3B1B.length - 2);
  const alpha = scaled - index;
  const a = hexToRgb(COLORMAP_3B1B[index]);
  const b = hexToRgb(COLORMAP_3B1B[index + 1]);
  return rgbToHex([
    a[0] + (b[0] - a[0]) * alpha,
    a[1] + (b[1] - a[1]) * alpha,
    a[2] + (b[2] - a[2]) * alpha,
  ]);
}

export function withAlpha(color: string, alpha: number): string {
  const value = color.trim();
  if (value.startsWith("#")) {
    const normalized = value.length === 4
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : value;
    const rgb = hexToRgb(normalized);
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }
  if (value.startsWith("rgb(")) {
    return value.replace(/^rgb\((.*)\)$/, `rgba($1, ${alpha})`);
  }
  return value;
}

export function applyTheme(theme: ThemeName, accent: AccentName): void {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  const vars = THEMES[theme] ?? THEMES["3b1b-dark"];
  const accentColor = ACCENTS[accent] ?? ACCENTS.blue;

  Object.entries(vars).forEach(([name, value]) => {
    root.style.setProperty(name, value);
  });
  root.style.setProperty("--accent", accentColor);
  root.style.setProperty("--font-scale", root.style.getPropertyValue("--font-scale") || "1");
  root.dataset.theme = theme;
  root.dataset.accent = accent;
}
