export type Theme = {
  bg: string;
  bg2: string;
  fg: string;
  accent: string;
  on: string;
};

export type VerifiedText = {
  text: string;
  source: string;
  verifiedAt: string;
};

export type GeneratedImage = {
  name: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  widths: number[];
  alpha: boolean;
};

export type HeroBitKind = "raisin" | "orange" | "citron" | "cherry";

export type HeroBit = {
  kind: HeroBitKind;
  x: number;
  y: number;
  rotate: number;
  depth: 1 | 2 | 3;
  size: number;
  desktopOnly?: boolean;
};

export type HeroCrumb = {
  art: number;
  x: number;
  lift: number;
  rotate: number;
  size: number;
  delay: number;
};

export type TeamId = "panettone" | "chocottone";

export type TeamBitKind =
  "raisin" | "orange" | "citron" | "cherry" | "drop1" | "drop2" | "drop3" | "chunk";

export type TeamBit = {
  kind: TeamBitKind;
  x: number;
  y: number;
  rotate: number;
  depth: 1 | 2 | 3;
  size: number;
  desktopOnly?: boolean;
};

export type Team = {
  id: TeamId;
  product: string;
  name: [string, string];
  almost: string;
  result: string;
  text: VerifiedText;
  store: string;
  theme: "cream" | "chocolate";
  bits: TeamBit[];
  burst: TeamBitKind[];
};

export type FermentationStage = {
  id: "raw" | "risen" | "baking" | "baked";
  label: string;
};

export type CatalogProduct = {
  id: string;
  name: string;
  href: string;
  image: { src: string; width: number; height: number };
  scale: number;
};

export type CardLook = {
  paper: string;
  star: string;
  credit: string;
  panel: [string, string];
};

export type CardContent = {
  name: string;
  team: TeamId;
  message: string;
};
