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

export type CeiaUnit = "days" | "hours" | "minutes";

export type CeiaCopy = {
  calendar: {
    month: number;
    ceiaDay: number;
    ceiaHour: number;
    festasDay: number;
    utcOffsetHours: number;
  };
  previewParam: string;
  before: string;
  after: string;
  natal: string;
  festas: string;
  units: Record<CeiaUnit, string>;
  spoken: Record<CeiaUnit, [string, string]> & { and: string };
};

export type SectionStub = {
  id: string;
  title: string;
  note: string;
  theme: "cream" | "gold" | "chocolate";
};
