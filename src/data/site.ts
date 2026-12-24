import { OFFICIAL } from "./links";

export const SITE = {
  name: "Bauducco Natal · experiência conceitual",
  shortName: "Bauducco Natal",
  description:
    "Redesign conceitual independente de uma página de Natal da Bauducco. Projeto de portfólio, sem vínculo ou aprovação da marca.",
  author: "Matheus Bezerra",
  handle: "@dev.matheusbezerra",
} as const;

export const NAV = {
  skip: "Pular para o conteúdo",
  label: "Principal",
  home: "Bauducco Natal, voltar ao início",
  homeHref: "#inicio",
  links: [
    { label: "Panettone e Chocottone", href: "#times", compact: false },
    { label: "Fermentação natural", href: "#fermentacao", compact: false },
    { label: "Produtos", href: "#catalogo", compact: true },
  ],
  cta: { label: "Monte seu cartão", href: "#cartao" },
} as const;

export const NOTICE = {
  title: "Projeto conceitual",
  text: "Protótipo de portfólio: redesign conceitual independente, sem vínculo ou aprovação da Bauducco.",
  link: { label: "Site oficial", href: OFFICIAL.home },
  newTab: "(abre em nova aba)",
} as const;

export const FOOTER = {
  greeting: ["Feliz", "Natal"],
  credit: `Conceito por ${SITE.author} · ${SITE.handle}`,
  rights: "Marcas e fotos pertencem aos respectivos titulares.",
} as const;

export const BRAND_LOGO = {
  src: "/img/brand/bauducco-logo.svg",
  width: 138,
  height: 48,
} as const;
