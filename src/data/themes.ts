import type { Theme } from "./types";

export const THEMES = {
  cream: { bg: "#FBF6EE", bg2: "#F3E7D3", fg: "#4B2A1A", accent: "#FDB71A", on: "#4B2A1A" },
  night: { bg: "#1C0D07", bg2: "#3A1D10", fg: "#FBF6EE", accent: "#FDB71A", on: "#4B2A1A" },
  gold: { bg: "#FDB71A", bg2: "#F2A100", fg: "#4B2A1A", accent: "#4B2A1A", on: "#FBF6EE" },
  chocolate: { bg: "#4B2A1A", bg2: "#5E3824", fg: "#FBF6EE", accent: "#FDB71A", on: "#4B2A1A" },
} as const satisfies Record<string, Theme>;

export const BASE_THEME: Theme = THEMES.cream;
