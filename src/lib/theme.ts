import type { CSSProperties } from "react";
import type { Theme } from "@/data/types";

type ThemeVars = Record<`--${keyof Theme}`, string>;

function themeVars(t: Theme): ThemeVars {
  return { "--bg": t.bg, "--bg2": t.bg2, "--fg": t.fg, "--accent": t.accent, "--on": t.on };
}

export function themeStyle(t: Theme): CSSProperties {
  return themeVars(t) as CSSProperties;
}
