#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PRODUCTS_DIR, ROOT } from "./images.mjs";
import { LOGO, PRODUCTS } from "./images-manifest.mjs";

const CREDITS = path.join(ROOT, "public/img/CREDITS.md");
const REPORT = path.join(PRODUCTS_DIR, "report.json");
const UA = "bauducco-concept-portfolio/1.0 (image fetch for an independent study project)";
const DELAY_MS = 1100;

const args = process.argv.slice(2);
const onlyIndex = args.indexOf("--only");
const only = onlyIndex >= 0 ? args[onlyIndex + 1]?.split(",") : undefined;
const skipLogo = args.includes("--skip-logo");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const today = new Date().toISOString().slice(0, 10);

class BlockedError extends Error {}

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "image/*" } });
  if (res.status === 403 || res.status === 429) throw new BlockedError(`${res.status} em ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get("content-type") ?? "";
  if (
    /text\/html/.test(type) &&
    /captcha|cf-challenge|blocked/i.test(buf.toString("utf8", 0, 2000))
  ) {
    throw new BlockedError(`desafio de bot em ${url}`);
  }
  return { status: res.status, buf, type };
}

function extensionOf(type, url) {
  if (/png/.test(type)) return "png";
  if (/webp/.test(type)) return "webp";
  if (/svg/.test(type)) return "svg";
  if (/jpe?g/.test(type)) return "jpg";
  const match = url.split("?")[0].match(/\.(png|webp|jpe?g|svg)$/i);
  return match ? match[1].toLowerCase().replace("jpeg", "jpg") : "jpg";
}

async function saveImage(product, file, buf, ext) {
  const dir = path.join(PRODUCTS_DIR, product.id);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${file.name}.${ext}`), buf);
  const meta = await sharp(buf).metadata();
  const stats = await sharp(buf).stats();
  const alpha = Boolean(meta.hasAlpha) && !stats.isOpaque;
  return { width: meta.width, height: meta.height, alpha, ext };
}

async function loadReport() {
  return existsSync(REPORT) ? JSON.parse(await readFile(REPORT, "utf8")) : {};
}

async function writeOutputs(report) {
  await mkdir(PRODUCTS_DIR, { recursive: true });
  await writeFile(REPORT, JSON.stringify(report, null, 2) + "\n");

  const rows = Object.values(report)
    .filter((e) => e.productId)
    .map(
      (e) =>
        `| ${e.full} | ${e.name} | ${e.page} | ${e.url} | ${e.date ?? "—"} | ${e.status === "ok" ? `${e.width}×${e.height}${e.alpha ? " · transparente" : " · fundo sólido"}` : e.status} |`,
    )
    .join("\n");

  const logoRow = report.logo
    ? `\n## Logo\n\n| Arquivo | Origem | URL | Data |\n|---|---|---|---|\n| ${LOGO.file.replace("public", "")} | ${LOGO.origin} | ${LOGO.url} | ${report.logo.date} |\n`
    : "";

  const existing = existsSync(CREDITS) ? await readFile(CREDITS, "utf8") : "";
  const cut = existing.indexOf("\n## Imagens geradas por IA");
  const tail = cut >= 0 ? existing.slice(cut) : "\n## Imagens geradas por IA\n\n(nenhuma)\n";

  await writeFile(
    CREDITS,
    `# Créditos e origem das imagens

Projeto conceitual independente para estudo e portfólio. Sem vínculo ou aprovação da Bauducco.
As fotos e o logo pertencem aos respectivos titulares. Uso provisório no protótipo de portfólio:
**permissão de uso ainda a verificar antes de qualquer publicação** (site em \`noindex\`).
O arquivo original de cada foto fica intacto em assets/products/{produto}/{nome}.{ext}, fora do que o site publica.
Consulta feita em ${today}.

## Fotos de produto (loja oficial)

| Produto | Vista | Página do produto | Imagem (URL) | Data | Dimensões |
|---|---|---|---|---|---|
${rows}
${logoRow}${tail}`,
  );
}

async function main() {
  const report = await loadReport();
  const products = only ? PRODUCTS.filter((p) => only.includes(p.id)) : PRODUCTS;
  let first = true;

  try {
    for (const product of products) {
      for (const file of product.files) {
        if (!first) await sleep(DELAY_MS);
        first = false;
        const key = `${product.id}/${file.name}`;
        const base = {
          productId: product.id,
          full: product.full,
          name: file.name,
          page: product.page,
          url: file.url,
          date: today,
        };
        const { status, buf, type } = await fetchBuffer(file.url);
        if (status !== 200) {
          report[key] = { ...base, status: `respondeu ${status}` };
          console.log(`– ${key}: ${status}`);
          continue;
        }
        const info = await saveImage(product, file, buf, extensionOf(type, file.url));
        report[key] = { ...base, status: "ok", ...info };
        console.log(
          `✓ ${key} (${info.width}×${info.height}, ${info.alpha ? "transparente" : "fundo sólido"})`,
        );
      }
    }

    if (!skipLogo && !only) {
      await sleep(DELAY_MS);
      const { status, buf } = await fetchBuffer(LOGO.url);
      if (status === 200) {
        const target = path.join(ROOT, LOGO.file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, buf);
        report.logo = { date: today, status: "ok" };
        console.log(`✓ logo (${buf.length} bytes)`);
      } else {
        console.log(`– logo: ${status}`);
      }
    }
  } catch (error) {
    if (error instanceof BlockedError) {
      console.error(`\n✖ Bloqueado pelo site (${error.message}). Parando sem contornar.`);
      await writeOutputs(report);
      process.exit(2);
    }
    throw error;
  }

  await writeOutputs(report);
}

await main();
