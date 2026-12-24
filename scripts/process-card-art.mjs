#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutout } from "./cutout.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "assets-src");
const OUT_DIR = path.join(ROOT, "public/img/card");
const GENERATED = path.join(ROOT, "src/data/card-art.generated.ts");
const LOGO = path.join(ROOT, "public/img/brand/bauducco-logo.svg");

const BOWL = { x: 547, y: 532, inner: 340 };
const HANDLE_HOLE = { x: 1042, y: 1065, radius: 36 };
const PILE = { x: 542, y: 535, radius: 286, core: 246, blur: 9, from: 196, to: 214 };
const WIRE = { from: 232, to: 150 };
const SIEVE_WIDTH = 720;
const LOGO_DENSITY = 420;

const ramp = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));

async function write(name, image, quality = 88) {
  const { data, info } = await image
    .webp({ quality, alphaQuality: 100, effort: 5 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(OUT_DIR, `${name}.webp`), data);
  return { src: `/img/card/${name}.webp`, width: info.width, height: info.height };
}

async function openMesh() {
  const { image, bounds } = await cutout(path.join(SRC_DIR, "peneira.png"));
  const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const light = Buffer.alloc(width * height);
  for (let index = 0; index < light.length; index++) {
    light[index] = Math.min(data[index * 4], data[index * 4 + 1], data[index * 4 + 2]);
  }
  const soft = await sharp(light, { raw: { width, height, channels: 1 } })
    .blur(PILE.blur)
    .extractChannel(0)
    .raw()
    .toBuffer();
  for (let index = 0; index < light.length; index++) {
    const x = (index % width) + bounds.left;
    const y = Math.floor(index / width) + bounds.top;
    const wire = ramp(light[index], WIRE.from, WIRE.to);
    const inBowl = Math.hypot(x - BOWL.x, y - BOWL.y) < BOWL.inner;
    const inHole = Math.hypot(x - HANDLE_HOLE.x, y - HANDLE_HOLE.y) < HANDLE_HOLE.radius;
    if (inBowl) {
      const reach = Math.hypot(x - PILE.x, y - PILE.y);
      const heap =
        ramp(soft[index], PILE.from, PILE.to) * ramp(reach, PILE.radius, PILE.radius - 30);
      const pile = Math.max(heap, ramp(reach, PILE.core, PILE.core - 36));
      const keep = Math.max(wire, pile);
      data[index * 4 + 3] = Math.round(data[index * 4 + 3] * keep);
    } else if (inHole) {
      data[index * 4 + 3] = Math.round(data[index * 4 + 3] * wire);
    }
  }
  const sieve = await write(
    "peneira",
    sharp(data, { raw: { width, height, channels: 4 } }).resize({ width: SIEVE_WIDTH }),
  );
  return {
    ...sieve,
    bowl: {
      x: Number(((BOWL.x - bounds.left) / width).toFixed(4)),
      y: Number(((BOWL.y - bounds.top) / height).toFixed(4)),
    },
  };
}

await mkdir(OUT_DIR, { recursive: true });

const [sieve, table, sugar, logo] = await Promise.all([
  openMesh(),
  write(
    "mesa",
    sharp(path.join(SRC_DIR, "mesa-escura.png"))
      .modulate({ saturation: 0.72, brightness: 0.95 })
      .resize({ width: 1536 }),
    80,
  ),
  write("acucar", sharp(path.join(SRC_DIR, "textura-acucar.png")).resize({ width: 900 }), 82),
  write("logo", sharp(LOGO, { density: LOGO_DENSITY })),
]);

const art = JSON.stringify({ sieve, table, sugar, logo }, null, 2);
await writeFile(GENERATED, `export const CARD_ART = ${art} as const;\n`);
console.log(art);
