import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ASSETS_DIR = path.join(ROOT, "assets");
export const PRODUCTS_DIR = path.join(ASSETS_DIR, "products");

export function webpWriter(folder) {
  const dir = path.join(ROOT, "public/img", folder);
  return async (name, pipeline, quality = 88) => {
    await mkdir(dir, { recursive: true });
    const { data, info } = await pipeline
      .webp({ quality, alphaQuality: 100, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    await writeFile(path.join(dir, `${name}.webp`), data);
    return { src: `/img/${folder}/${name}.webp`, width: info.width, height: info.height };
  };
}
