#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutout as cutoutFile } from "./cutout.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "assets-src");
const OUT_DIR = path.join(ROOT, "public/img/hero");
const GENERATED = path.join(ROOT, "src/data/hero-art.generated.ts");

const LOAF_HEIGHT = 1080;
const BOW_WIDTH = 900;
const TEXTURE_WIDTH = 1200;
const RIBBON_LENGTH = 900;
const BIT_SIZE = 256;
const CRUMB_SIZE = 240;
const STEAM_HEIGHT = 900;
const STEAM_CROP = { left: 300, top: 360, width: 440, height: 1160 };
const STEAM_GAIN = 1.5;

const CRUMBS = [
  { left: 5, top: 10, width: 440, height: 400 },
  { left: 460, top: 20, width: 330, height: 410 },
  { left: 820, top: 10, width: 425, height: 400 },
  { left: 80, top: 430, width: 500, height: 390 },
  { left: 700, top: 450, width: 450, height: 350 },
  { left: 15, top: 860, width: 340, height: 360 },
  { left: 365, top: 840, width: 450, height: 380 },
  { left: 860, top: 880, width: 380, height: 340 },
];

const BITS = [
  { kind: "raisin", file: "fruta-passa", alt: "Uva-passa" },
  { kind: "orange", file: "fruta-laranja", alt: "Laranja cristalizada" },
  { kind: "citron", file: "fruta-cidra", alt: "Cidra cristalizada" },
  { kind: "cherry", file: "fruta-cereja", alt: "Cereja cristalizada" },
];

const cutout = async (file, region) =>
  (await cutoutFile(path.join(SRC_DIR, `${file}.png`), region)).image;

async function write(name, image, resize) {
  const pipeline = sharp(image).resize({ ...resize, withoutEnlargement: true });
  const { data, info } = await pipeline
    .webp({ quality: 88, alphaQuality: 100, effort: 5 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(OUT_DIR, `${name}.webp`), data);
  return { src: `/img/hero/${name}.webp`, width: info.width, height: info.height };
}

async function luminanceToAlpha(file, region) {
  const { data, info } = await sharp(path.join(SRC_DIR, `${file}.png`))
    .extract(region)
    .greyscale()
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4, 255);
  for (let index = 0; index < data.length; index++) {
    out[index * 4 + 3] = Math.min(255, Math.round(Math.max(0, data[index] - 3) * STEAM_GAIN));
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
}

await mkdir(OUT_DIR, { recursive: true });

const whole = await write("panettone-inteiro", await cutout("panettone-inteiro"), {
  height: LOAF_HEIGHT,
});
const cut = await write("panettone-metades", await cutout("panettone-metades"), {
  height: LOAF_HEIGHT,
});
const bow = await write("laco", await cutout("laco-novo"), { width: BOW_WIDTH });
const texture = await write("textura-caixa", path.join(SRC_DIR, "textura-caixa.png"), {
  width: TEXTURE_WIDTH,
});
const ribbon = await cutout("fita");
const ribbonH = await write("fita-h", await sharp(ribbon).rotate(90).png().toBuffer(), {
  width: RIBBON_LENGTH,
});

const bits = {};
for (const bit of BITS) {
  const image = await write(bit.file, await cutout(bit.file), {
    width: BIT_SIZE,
    height: BIT_SIZE,
    fit: "inside",
  });
  bits[bit.kind] = { ...image, alt: bit.alt };
}

const crumbs = [];
for (const [index, region] of CRUMBS.entries()) {
  crumbs.push(
    await write(`migalha-${index + 1}`, await cutout("migalhas", region), {
      width: CRUMB_SIZE,
      height: CRUMB_SIZE,
      fit: "inside",
    }),
  );
}
const steam = await write("vapor", await luminanceToAlpha("vapor", STEAM_CROP), {
  height: STEAM_HEIGHT,
});

const loafAspect = cut.width / cut.height;
const wholeFraction = Math.min(1, whole.width / cut.width);

const file = `export const HERO_ART = {
  loaf: {
    aspect: ${loafAspect.toFixed(4)},
    wholeFraction: ${wholeFraction.toFixed(4)},
    whole: ${JSON.stringify(whole)},
    cut: ${JSON.stringify(cut)},
  },
  bow: ${JSON.stringify(bow)},
  texture: ${JSON.stringify(texture)},
  ribbonH: ${JSON.stringify(ribbonH)},
  crumbs: ${JSON.stringify(crumbs)},
  steam: ${JSON.stringify(steam)},
  bits: ${JSON.stringify(bits, null, 2).replace(/\n/g, "\n  ")},
} as const;
`;
await writeFile(GENERATED, file);
console.log(
  `loaf ${whole.width}x${whole.height} / ${cut.width}x${cut.height} · fração ${wholeFraction.toFixed(3)} · laço ${bow.width}x${bow.height} · fita ${ribbonH.width}x${ribbonH.height}`,
);
