export const HERO_ART = {
  loaf: {
    aspect: 1.1764,
    wholeFraction: 0.7936,
    whole: { src: "/img/hero/panettone-inteiro.webp", width: 942, height: 1013 },
    cut: { src: "/img/hero/panettone-metades.webp", width: 1187, height: 1009 },
  },
  bow: { src: "/img/hero/laco.webp", width: 900, height: 774 },
  texture: { src: "/img/hero/textura-caixa.webp", width: 1200, height: 800 },
  ribbonH: { src: "/img/hero/fita-h.webp", width: 900, height: 151 },
  crumbs: [
    { src: "/img/hero/migalha-1.webp", width: 240, height: 211 },
    { src: "/img/hero/migalha-2.webp", width: 191, height: 240 },
    { src: "/img/hero/migalha-3.webp", width: 240, height: 224 },
    { src: "/img/hero/migalha-4.webp", width: 240, height: 189 },
    { src: "/img/hero/migalha-5.webp", width: 240, height: 184 },
    { src: "/img/hero/migalha-6.webp", width: 222, height: 240 },
    { src: "/img/hero/migalha-7.webp", width: 240, height: 200 },
    { src: "/img/hero/migalha-8.webp", width: 240, height: 215 },
  ],
  steam: { src: "/img/hero/vapor.webp", width: 341, height: 900 },
  bits: {
    raisin: {
      src: "/img/hero/fruta-passa.webp",
      width: 226,
      height: 256,
      alt: "Uva-passa",
    },
    orange: {
      src: "/img/hero/fruta-laranja.webp",
      width: 233,
      height: 256,
      alt: "Laranja cristalizada",
    },
    citron: {
      src: "/img/hero/fruta-cidra.webp",
      width: 233,
      height: 256,
      alt: "Cidra cristalizada",
    },
    cherry: {
      src: "/img/hero/fruta-cereja.webp",
      width: 256,
      height: 255,
      alt: "Cereja cristalizada",
    },
  },
} as const;
