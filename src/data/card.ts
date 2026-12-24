import { SITE } from "./site";
import type { CardLook, TeamBitKind, TeamId } from "./types";

export const CARD = {
  id: "cartao",
  title: "Monte seu cartão de Natal",
  text: "Escreva o seu nome, escolha o time e peneire o açúcar por cima.",
  name: { label: "Seu nome", placeholder: "Escreva aqui", max: 16 },
  team: "Seu time",
  message: "Sua mensagem",
  hint: "Arraste a peneira sobre o nome",
  sprinkle: "Polvilhar açúcar",
  again: "Polvilhar de novo",
  save: "Baixar cartão",
  saved: "Cartão pronto. O arquivo foi salvo.",
  failed: "Não deu para gerar o cartão. Tente de novo.",
  ready: "O nome apareceu em açúcar no cartão.",
  preview: "Prévia do cartão",
  greeting: "Feliz Natal",
  credit: `Conceito por ${SITE.handle}`,
  file: "cartao-de-natal",
} as const;

export const CARD_MESSAGES = [
  "Que o amor que nasceu no Natal more na sua casa.",
  "Que nunca falte fé, panettone e gente querida à mesa.",
  "Que a luz do Menino Jesus ilumine a sua família.",
] as const;

export const CARD_TEAM_LINE: Record<TeamId, { named: string; plain: string }> = {
  panettone: { named: "é Time Panettone", plain: "Time Panettone" },
  chocottone: { named: "é Time Chocottone", plain: "Time Chocottone" },
};

export const CARD_LOOKS: Record<TeamId, CardLook> = {
  panettone: {
    paper: "#FDB71A",
    star: "#FBF6EE",
    credit: "#4B2A1A",
    panel: ["#5E3824", "#2C150B"],
  },
  chocottone: {
    paper: "#5E3824",
    star: "#FDB71A",
    credit: "#FBF6EE",
    panel: ["#3A1D10", "#150904"],
  },
};

export const CARD_BITS: Record<
  TeamId,
  { kind: TeamBitKind; x: number; y: number; size: number; rotate: number }[]
> = {
  panettone: [
    { kind: "orange", x: 186, y: 1216, size: 104, rotate: -14 },
    { kind: "raisin", x: 262, y: 1112, size: 62, rotate: 24 },
    { kind: "cherry", x: 902, y: 1222, size: 98, rotate: 8 },
    { kind: "citron", x: 822, y: 1118, size: 64, rotate: 30 },
  ],
  chocottone: [
    { kind: "drop1", x: 188, y: 1216, size: 108, rotate: -12 },
    { kind: "drop2", x: 266, y: 1112, size: 58, rotate: 30 },
    { kind: "chunk", x: 902, y: 1220, size: 104, rotate: 14 },
    { kind: "drop3", x: 820, y: 1116, size: 62, rotate: -24 },
  ],
};
