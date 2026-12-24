#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ASSETS_DIR, PRODUCTS_DIR, ROOT, webpWriter } from "./images.mjs";
import { cutout } from "./cutout.mjs";

const save = webpWriter("teams");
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

const write = (name, image, resize) => save(name, sharp(image).resize(resize));

const reference = await cutout(path.join(ASSETS_DIR, "panettone-metades.png"));
const chocolate = await cutout(path.join(ASSETS_DIR, "chocottone-metades.png"));
for (const side of ["left", "top", "width", "height"]) {
  const drift = Math.abs(reference.bounds[side] - chocolate.bounds[side]);
  if (drift > MAX_DRIFT) throw new Error(`chocottone desalinhado em ${side}: ${drift}px`);
}
const loaf = await write("chocottone-metades", chocolate.image, {
  width: reference.bounds.width,
  height: reference.bounds.height,
  fit: "fill",
});

const sheet = path.join(ASSETS_DIR, "gotas-chocolate.png");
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
