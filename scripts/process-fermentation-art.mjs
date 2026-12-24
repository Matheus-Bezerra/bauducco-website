#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutout } from "./cutout.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "assets-src");
const OUT_DIR = path.join(ROOT, "public/img/fermentation");
const GENERATED = path.join(ROOT, "src/data/fermentation-art.generated.ts");

const SOURCE_SIZE = 1254;
const MOLD_FRAME = { left: 140, top: 110, width: 970, height: 1040 };
const MOLD_RIM = 605;
const PAPER_CURVE = 48;
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };
const BLEED = { top: 6, right: 6, bottom: 0, left: 6 };
const CLOTH = { left: 0, top: 480, width: 1536, height: 544 };

const DOUGHS = [
  { key: "raw", source: "massa-crua" },
  { key: "risen", source: "massa-crescida" },
];
const MOLDS = [
  { key: "molded", source: "massa-forma", output: "massa-forma" },
  { key: "baking", source: "panettone-assando", output: "panettone-assando" },
  { key: "baked", source: "panettone-inteiro", output: "panettone-pronto" },
];

async function write(name, image) {
  const { data, info } = await image
    .webp({ quality: 88, alphaQuality: 100, effort: 5 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(OUT_DIR, `${name}.webp`), data);
  return { src: `/img/fermentation/${name}.webp`, width: info.width, height: info.height };
}

async function framed(source) {
  const { image, bounds } = await cutout(path.join(SRC_DIR, `${source}.png`));
  const placed = await sharp({
    create: {
      width: SOURCE_SIZE,
      height: SOURCE_SIZE,
      channels: 4,
      background: CLEAR,
    },
  })
    .composite([{ input: image, left: bounds.left, top: bounds.top }])
    .png()
    .toBuffer();
  const top = (bounds.top - MOLD_FRAME.top) / MOLD_FRAME.height;
  return { image: await sharp(placed).extract(MOLD_FRAME).png().toBuffer(), top };
}

await mkdir(OUT_DIR, { recursive: true });

const stages = {};
for (const { key, source } of DOUGHS) {
  const { image } = await cutout(path.join(SRC_DIR, `${source}.png`));
  stages[key] = {
    ...(await write(
      source,
      sharp(image)
        .resize({ width: 1000 })
        .extend({ ...BLEED, background: CLEAR }),
    )),
    top: 0,
  };
}
for (const { key, source, output } of MOLDS) {
  const { image, top } = await framed(source);
  stages[key] = { ...(await write(output, sharp(image))), top: Number(top.toFixed(4)) };
}

const { width, height } = MOLD_FRAME;
const rim = MOLD_RIM - MOLD_FRAME.top;
const paperMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="M0 ${rim}Q${width / 2} ${rim + PAPER_CURVE * 2} ${width} ${rim}V${height}H0Z" fill="#fff"/></svg>`,
);
const { image: molded } = await framed("massa-forma");
const paper = await write(
  "forma",
  sharp(molded).composite([{ input: paperMask, blend: "dest-in" }]),
);
const strip = await sharp(path.join(SRC_DIR, "toalha-mesa.png")).extract(CLOTH).png().toBuffer();
const mirrored = await sharp(strip).flop().toBuffer();
const cloth = await write(
  "toalha",
  sharp(strip)
    .extend({ right: CLOTH.width, background: CLEAR })
    .composite([{ input: mirrored, left: CLOTH.width, top: 0 }]),
);

const art = JSON.stringify(
  { rim: Number((rim / height).toFixed(4)), stages, paper, cloth },
  null,
  2,
);
await writeFile(GENERATED, `export const FERMENTATION_ART = ${art} as const;\n`);
console.log(art);
