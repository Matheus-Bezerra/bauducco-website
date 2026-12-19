import type { CeiaCopy } from "./types";

export const CEIA: CeiaCopy = {
  calendar: { month: 12, ceiaDay: 24, ceiaHour: 20, festasDay: 26, utcOffsetHours: -3 },
  previewParam: "agora",
  before: "faltam",
  after: "para a ceia",
  natal: "Feliz Natal!",
  festas: "Boas festas",
  units: { days: "d", hours: "h", minutes: "min" },
  spoken: {
    days: ["dia", "dias"],
    hours: ["hora", "horas"],
    minutes: ["minuto", "minutos"],
    and: "e",
  },
};
