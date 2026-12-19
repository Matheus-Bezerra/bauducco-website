import type { SectionStub } from "./types";

export const HERO_STUB: SectionStub = {
  id: "inicio",
  title: "O Natal começa quando abre o panettone.",
  note: "O hero com a caixa de presente chega na F3.",
  theme: "cream",
};

export const SECTION_STUBS: SectionStub[] = [
  {
    id: "times",
    title: "Time Panettone × Time Chocottone",
    note: "O divisor arrastável chega na F4.",
    theme: "chocolate",
  },
  {
    id: "fermentacao",
    title: "Fermentação natural",
    note: "O scroll horizontal com a massa crescendo chega na F5.",
    theme: "gold",
  },
  {
    id: "catalogo",
    title: "Catálogo de Natal",
    note: "As fotos oficiais dos produtos chegam na F5.",
    theme: "cream",
  },
  {
    id: "cartao",
    title: "Monte seu cartão de Natal",
    note: "O gerador de cartão em PNG chega na F6.",
    theme: "chocolate",
  },
];
