import { OFFICIAL } from "./links";
import type { Team, TeamId } from "./types";

export const TEAMS_SECTION = {
  id: "times",
  title: ["Qual é o", "seu time?"],
  hint: ["Arraste a fita", "e escolha seu time"],
  slider: "Dividir entre Panettone e Chocottone",
  store: "Ver na loja oficial",
  again: "Trocar de time",
  artLabel:
    "Ilustração: um panettone partido ao meio. De um lado da fita, miolo com frutas cristalizadas e uvas-passas; do outro, com gotas de chocolate.",
} as const;

export const TEAMS: Record<TeamId, Team> = {
  panettone: {
    id: "panettone",
    product: "Panettone",
    name: ["Time", "Panettone"],
    almost: "Quase Time Panettone…",
    result: "Você é Time Panettone!",
    text: {
      text: "Massa macia, com frutas cristalizadas e uvas-passas, o sabor tradicional do Natal.",
      source: OFFICIAL.home,
      verifiedAt: "2026-12-19",
    },
    store: `${OFFICIAL.store}panettone-908g/p`,
    theme: "cream",
    bits: [
      { kind: "raisin", x: 0.07, y: 0.24, rotate: 20, depth: 2, size: 60, desktopOnly: true },
      { kind: "orange", x: 0.21, y: 0.33, rotate: -18, depth: 1, size: 44 },
      { kind: "citron", x: 0.05, y: 0.74, rotate: 30, depth: 3, size: 92 },
      { kind: "cherry", x: 0.19, y: 0.8, rotate: 0, depth: 2, size: 58, desktopOnly: true },
      { kind: "raisin", x: 0.25, y: 0.68, rotate: -40, depth: 1, size: 40, desktopOnly: true },
      { kind: "orange", x: 0.33, y: 0.92, rotate: 24, depth: 2, size: 56, desktopOnly: true },
      { kind: "orange", x: 0.93, y: 0.26, rotate: 40, depth: 3, size: 88 },
      { kind: "raisin", x: 0.79, y: 0.34, rotate: -25, depth: 2, size: 56, desktopOnly: true },
      { kind: "citron", x: 0.77, y: 0.78, rotate: 12, depth: 1, size: 46, desktopOnly: true },
      { kind: "cherry", x: 0.92, y: 0.72, rotate: 0, depth: 2, size: 62 },
    ],
    burst: ["raisin", "orange", "citron", "cherry"],
  },
  chocottone: {
    id: "chocottone",
    product: "Chocottone",
    name: ["Time", "Chocottone"],
    almost: "Quase Time Chocottone…",
    result: "Você é Time Chocottone!",
    text: {
      text: "Criado pela Bauducco, massa macia com generosas gotas de chocolate.",
      source: OFFICIAL.home,
      verifiedAt: "2026-12-19",
    },
    store: `${OFFICIAL.store}chocottone-908g/p`,
    theme: "chocolate",
    bits: [
      { kind: "drop1", x: 0.95, y: 0.2, rotate: 16, depth: 3, size: 92 },
      { kind: "drop2", x: 0.8, y: 0.5, rotate: -20, depth: 1, size: 40 },
      { kind: "chunk", x: 0.88, y: 0.75, rotate: 34, depth: 2, size: 58 },
      { kind: "drop3", x: 0.74, y: 0.1, rotate: 10, depth: 2, size: 54, desktopOnly: true },
      { kind: "drop1", x: 0.69, y: 0.88, rotate: -30, depth: 1, size: 40, desktopOnly: true },
      { kind: "drop2", x: 0.85, y: 0.32, rotate: 45, depth: 2, size: 60, desktopOnly: true },
      { kind: "drop3", x: 0.06, y: 0.3, rotate: 12, depth: 3, size: 88 },
      { kind: "drop1", x: 0.2, y: 0.62, rotate: -14, depth: 2, size: 56, desktopOnly: true },
      { kind: "chunk", x: 0.13, y: 0.86, rotate: 50, depth: 1, size: 44 },
      { kind: "drop2", x: 0.28, y: 0.2, rotate: -35, depth: 1, size: 40, desktopOnly: true },
    ],
    burst: ["drop1", "drop2", "drop3", "chunk"],
  },
};

export const TEAM_ORDER: TeamId[] = ["panettone", "chocottone"];
