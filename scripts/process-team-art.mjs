#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutout } from "./cutout.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "assets-src");
const PRODUCTS_DIR = path.join(ROOT, "public/img/products");
const OUT_DIR = path.join(ROOT, "public/img/teams");
const GENERATED = path.join(ROOT, "src/data/team-art.generated.ts");

const BIT_SIZE = 256;
const BOX_HEIGHT = 1000;
const MAX_DRIFT = 24;

const BITS = [
  { kind: "drop1", file: "gota-1", column: 0, row: 0 },
  { kind: "drop2", file: "gota-2", column: 1, row: 0 },
  { kind: "drop3", file: "gota-3", column: 0, row: 1 },
  { kind: "chunk", file: "pedaco-chocolate", column: 1, row: 1 },
];

const BOXES = [
  { team: "panettone", source: "panettone-908g/vista-2.jpg", alt: "Caixa do Panettone 908g" },
  { team: "chocottone", source: "chocottone-908g/capa.jpg", alt: "Caixa do Chocottone 908g" },
];

async function write(name, image, resize) {
  const { data, info } = await sharp(image)
    .resize(resize)
    .webp({ quality: 88, alphaQuality: 100, effort: 5 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(OUT_DIR, `${name}.webp`), data);
  return { src: `/img/teams/${name}.webp`, width: info.width, height: info.height };
}

await mkdir(OUT_DIR, { recursive: true });

const reference = await cutout(path.join(SRC_DIR, "panettone-metades.png"));
const chocolate = await cutout(path.join(SRC_DIR, "chocottone-metades.png"));
for (const side of ["left", "top", "width", "height"]) {
  const drift = Math.abs(reference.bounds[side] - chocolate.bounds[side]);
  if (drift > MAX_DRIFT) throw new Error(`chocottone desalinhado em ${side}: ${drift}px`);
}
const loaf = await write("chocottone-metades", chocolate.image, {
  width: reference.bounds.width,
  height: reference.bounds.height,
  fit: "fill",
});

const sheet = path.join(SRC_DIR, "gotas-chocolate.png");
const { width, height } = await sharp(sheet).metadata();
const bits = {};
for (const { kind, file, column, row } of BITS) {
  const cell = { width: Math.floor(width / 2), height: Math.floor(height / 2) };
  const region = { left: column * cell.width, top: row * cell.height, ...cell };
  bits[kind] = await write(file, (await cutout(sheet, region)).image, {
    width: BIT_SIZE,
    height: BIT_SIZE,
    fit: "inside",
  });
}

const boxes = {};
for (const { team, source, alt } of BOXES) {
  const image = (await cutout(path.join(PRODUCTS_DIR, source), undefined, { convex: true })).image;
  const size = { height: BOX_HEIGHT, withoutEnlargement: true };
  boxes[team] = { ...(await write(`caixa-${team}`, image, size)), alt };
}

const art = JSON.stringify({ loaf, bits, boxes }, null, 2);
await writeFile(GENERATED, `export const TEAM_ART = ${art} as const;\n`);
console.log("desvio", reference.bounds, chocolate.bounds);
