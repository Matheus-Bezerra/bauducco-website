import type { CSSProperties } from "react";
import type { Theme } from "@/data/types";

export const THEME_KEYS = ["bg", "bg2", "fg", "accent", "on"] as const;

export type ThemeVars = Record<`--${(typeof THEME_KEYS)[number]}`, string>;

export function themeVars(t: Theme): ThemeVars {
  return { "--bg": t.bg, "--bg2": t.bg2, "--fg": t.fg, "--accent": t.accent, "--on": t.on };
}

export function themeStyle(t: Theme): CSSProperties {
  return themeVars(t) as CSSProperties;
}
