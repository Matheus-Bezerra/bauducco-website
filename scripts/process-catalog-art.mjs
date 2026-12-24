#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PRODUCTS_DIR, ROOT, webpWriter } from "./images.mjs";
import { cutout } from "./cutout.mjs";

const write = webpWriter("catalog");
const GENERATED = path.join(ROOT, "src/data/catalog-art.generated.ts");
const MAX_SIDE = 640;

const PRODUCTS = [
  { id: "panettone-908g", file: "vista-2.jpg", convex: true },
  { id: "chocottone-908g", file: "capa.jpg", convex: true },
  { id: "panettone-lata-750g", file: "vista-1.jpg", convex: true },
  { id: "chocottone-lata-750g", file: "vista-1.png", convex: true },
  { id: "chocottone-maxi-gotas-450g", file: "vista-1.jpg", convex: true },
  { id: "chocottone-maxi-trufa-450g", file: "vista-1.jpg", convex: true },
  { id: "cesta-20-itens", file: "vista-1.jpg", convex: false },
  { id: "cesta-15-itens", file: "vista-1.jpg", convex: false },
  { id: "cesta-3-itens", file: "vista-1.jpg", convex: false },
];

const art = {};
for (const { id, file, convex } of PRODUCTS) {
  const photo = await sharp(path.join(PRODUCTS_DIR, id, file))
    .flatten({ background: "#fff" })
    .png()
    .toBuffer();
  const { image } = await cutout(photo, undefined, { convex });
  art[id] = await write(
    id,
    sharp(image).resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    }),
  );
}

await writeFile(
  GENERATED,
  `export const CATALOG_ART = ${JSON.stringify(art, null, 2)} as const;\n`,
);
