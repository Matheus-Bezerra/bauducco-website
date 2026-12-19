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
