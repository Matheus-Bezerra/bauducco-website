import { OFFICIAL } from "./links";
import type { FermentationStage, VerifiedText } from "./types";

export const FERMENTATION = {
  id: "fermentacao",
  title: "Fermentação natural",
  oven: "No forno, a casca doura.",
  table: ["Pronto para", "a mesa."],
  poke: "Apertar a massa",
  stagesLabel: "Etapas da massa",
  artLabel:
    "Ilustração: uma massa de panettone cresce, entra na forma, assa no forno e chega pronta à mesa.",
} as const;

export const FERMENTATION_TEXT: VerifiedText = {
  text: "A técnica usada há mais de 70 anos em nossos Pães, Panettones, Chocottone e Colombas.",
  source: OFFICIAL.home,
  verifiedAt: "2026-12-19",
};

export const FERMENTATION_STAGES: FermentationStage[] = [
  { id: "raw", label: "Massa" },
  { id: "risen", label: "Fermentação" },
  { id: "baking", label: "Forno" },
  { id: "baked", label: "Mesa" },
];
