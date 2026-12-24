export const FERMENTATION_ART = {
  rim: 0.476,
  stages: {
    raw: {
      src: "/img/fermentation/massa-crua.webp",
      width: 1012,
      height: 789,
      top: 0,
    },
    risen: {
      src: "/img/fermentation/massa-crescida.webp",
      width: 1012,
      height: 846,
      top: 0,
    },
    molded: {
      src: "/img/fermentation/massa-forma.webp",
      width: 970,
      height: 1040,
      top: 0.1519,
    },
    baking: {
      src: "/img/fermentation/panettone-assando.webp",
      width: 970,
      height: 1040,
      top: 0.0173,
    },
    baked: {
      src: "/img/fermentation/panettone-pronto.webp",
      width: 970,
      height: 1040,
      top: 0.0183,
    },
  },
  paper: {
    src: "/img/fermentation/forma.webp",
    width: 970,
    height: 1040,
  },
  cloth: {
    src: "/img/fermentation/toalha.webp",
    width: 3072,
    height: 544,
  },
} as const;
