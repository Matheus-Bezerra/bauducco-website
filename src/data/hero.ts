import type { HeroBit, HeroCrumb } from "./types";

export const HERO = {
  id: "inicio",
  title: "Abra o presente. A mesa está posta.",
  reveal: "Feito com fermentação natural.",
  hint: "Puxe o laço ou role para abrir",
  pull: "Puxar o laço e abrir o presente",
  skip: { pointer: "Esc para pular", touch: "Toque para pular" },
  shake: "Chacoalhar o presente",
  box: { product: "Panettone" },
  artLabel:
    "Ilustração: uma caixa de panettone embrulhada para presente se abre, o panettone sobe e se parte ao meio, espalhando frutas cristalizadas e uvas-passas.",
} as const;

export const HERO_BITS: HeroBit[] = [
  { kind: "raisin", x: -0.78, y: -0.5, rotate: 20, depth: 1, size: 0.08 },
  { kind: "orange", x: 0.8, y: -0.46, rotate: -15, depth: 1, size: 0.08 },
  { kind: "citron", x: -0.55, y: 0.66, rotate: 35, depth: 1, size: 0.07 },
  { kind: "raisin", x: 0.62, y: 0.72, rotate: -40, depth: 1, size: 0.08 },
  { kind: "cherry", x: -0.94, y: 0.12, rotate: 10, depth: 1, size: 0.07, desktopOnly: true },
  { kind: "citron", x: 0.95, y: 0.18, rotate: -25, depth: 1, size: 0.07, desktopOnly: true },
  { kind: "raisin", x: 0.06, y: 0.9, rotate: 60, depth: 1, size: 0.07, desktopOnly: true },
  { kind: "orange", x: -0.62, y: -0.16, rotate: 25, depth: 2, size: 0.1 },
  { kind: "raisin", x: 0.58, y: -0.08, rotate: -30, depth: 2, size: 0.1 },
  { kind: "cherry", x: -0.4, y: 0.42, rotate: 0, depth: 2, size: 0.09 },
  { kind: "citron", x: 0.44, y: 0.44, rotate: 45, depth: 2, size: 0.1 },
  { kind: "raisin", x: -0.5, y: -0.44, rotate: 15, depth: 2, size: 0.09, desktopOnly: true },
  { kind: "orange", x: 0.5, y: -0.46, rotate: -20, depth: 2, size: 0.09, desktopOnly: true },
  { kind: "raisin", x: -0.84, y: 0.48, rotate: -50, depth: 2, size: 0.1, desktopOnly: true },
  { kind: "raisin", x: -0.62, y: 0.08, rotate: 30, depth: 3, size: 0.12 },
  { kind: "orange", x: 0.7, y: 0.28, rotate: -35, depth: 3, size: 0.13 },
  { kind: "citron", x: -0.72, y: 0.86, rotate: 20, depth: 3, size: 0.12 },
  { kind: "raisin", x: 0.86, y: -0.3, rotate: -10, depth: 3, size: 0.12 },
  { kind: "cherry", x: -0.9, y: -0.36, rotate: 0, depth: 3, size: 0.11, desktopOnly: true },
  { kind: "orange", x: 0.24, y: 0.92, rotate: 40, depth: 3, size: 0.12, desktopOnly: true },
];

export const HERO_CRUMBS: HeroCrumb[] = [
  { art: 0, x: -0.34, lift: 0.3, rotate: -220, size: 0.15, delay: 0 },
  { art: 1, x: 0.12, lift: 0.36, rotate: 160, size: 0.09, delay: 0.05 },
  { art: 2, x: 0.38, lift: 0.26, rotate: 240, size: 0.14, delay: 0 },
  { art: 3, x: -0.16, lift: 0.4, rotate: -140, size: 0.1, delay: 0.08 },
  { art: 4, x: 0.24, lift: 0.34, rotate: 200, size: 0.12, delay: 0.04 },
  { art: 5, x: -0.5, lift: 0.18, rotate: -260, size: 0.1, delay: 0.02 },
  { art: 6, x: 0.54, lift: 0.16, rotate: 180, size: 0.11, delay: 0.06 },
  { art: 7, x: -0.24, lift: 0.22, rotate: 150, size: 0.08, delay: 0.1 },
  { art: 5, x: 0.06, lift: 0.28, rotate: -190, size: 0.05, delay: 0.03 },
  { art: 1, x: -0.08, lift: 0.32, rotate: 210, size: 0.05, delay: 0 },
  { art: 6, x: 0.32, lift: 0.12, rotate: -170, size: 0.05, delay: 0.08 },
  { art: 3, x: -0.42, lift: 0.1, rotate: 130, size: 0.06, delay: 0.05 },
];
